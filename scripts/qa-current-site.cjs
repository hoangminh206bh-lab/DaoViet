/* Kiểm thử hành vi của giao diện hiện tại (thay các script tìm giao diện cũ như #featured-grid).
 * Chạy: python3 -m http.server 4189 &  DV_BASE_URL=http://127.0.0.1:4189/ node scripts/qa-current-site.cjs
 */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const DESKTOP = { width: 1366, height: 800 };
const PHONE = { width: 390, height: 844 };
const P = 'daoviet.v2.';

const tests = [];
const test = (name, fn, opts = {}) => tests.push({ name, fn, opts });

const store = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), P + key);
const open = async (page, path, ready) => {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  if (ready) await page.waitForSelector(ready, { state: 'attached' });
};
const TRIP = '.it .it-day';

test('Trang 3D và bản đồ ảnh cũ chuyển về trang vùng, trang vùng không còn khối 3D', async (page) => {
  for (const [old, region] of [['ha-giang-3d.html', 'ha-giang'], ['phan-thiet-3d.html', 'phan-thiet'], ['dalat-3d.html', 'da-lat'], ['vung-tau-3d.html', 'vung-tau'], ['prototype-vung-tau-photo-map/index.html', 'vung-tau']]) {
    await page.goto(new URL(old + '?lang=en', BASE).href, { waitUntil: 'commit' });
    await page.waitForURL((u) => u.pathname.endsWith('/vung-dat.html') && u.searchParams.get('r') === region && u.searchParams.get('lang') === 'en');
    await page.locator('h1').first().waitFor();
    assert.equal(await page.locator('a[href*="3d.html"]').count(), 0, `${region} vẫn còn liên kết 3D`);
    assert.doesNotMatch(await page.locator('main').innerText(), /\b3D\b/, `${region} vẫn còn chữ 3D`);
  }
});

test('Lịch trình: đủ 35 vùng, vùng nào cũng có nơi ghé, bữa ăn và cách đi', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  const ids = await page.locator('[data-it-region]').evaluateAll((els) => [...new Set(els.map((e) => e.dataset.itRegion))]);
  assert.equal(ids.length, 35, ids.join());
  for (const id of ids) {
    await page.evaluate((r) => document.querySelector(`[data-it-region="${r}"]`).click(), id);
    await page.waitForFunction((r) => new URLSearchParams(location.search).get('r') === r, id);
    assert.ok(await page.locator('.it .it-day').count() >= 1, `${id} không có ngày nào`);
    assert.ok(await page.locator('.it .it-eat').count() >= 1, `${id} chưa ghi bữa ăn`);
    assert.ok(await page.locator('.it .it-go').count() >= 1, `${id} chưa ghi cách đi`);
    assert.doesNotMatch(await page.locator('.it').innerText(), /undefined|NaN|\[object/, id);
  }
});

test('Lịch trình: ngày nào cũng có ăn sáng, ăn trưa, nghỉ ngơi, giờ giấc nối nhau và về chỗ ở trước 22 giờ', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  const bad = await page.evaluate(async () => {
    const { plansOf, routes } = await import('./js/app/lich-trinh.js');
    const { clockOf, partsOf, NGU_DOC_DUONG } = await import('./js/app/gio-di.js');
    const { REGIONS, hasCoords, placeById } = await import('./js/app/data.js');
    const info = (id) => { const p = placeById(id); return { r: p.r, d: p.d, at: hasCoords(p) ? [p.lat, p.lng] : null }; };
    const out = [];
    const check = (tag, days) => clockOf(days, info).forEach((rows, i) => {
      const say = (x) => out.push(`${tag} ngày ${i + 1}: ${x}`);
      const meal = (k) => rows.find((e) => (e.kind === 'eat' && e.x.slot === k) || (e.kind === 'meal' && e.what === k));
      const main = rows.filter((e) => !e.inside);
      if (main.some((e) => !(e.from >= 0 && e.to >= e.from))) say('giờ bị lỗi');
      if (main.some((e, n) => n && e.from < main[n - 1].to)) say('hai việc chồng giờ');
      if (rows.at(-1).to > 22 * 60) say('về quá muộn');
      if (rows[0].from < 9 * 60 && !meal('am')) say('không có bữa sáng');
      if (rows[0].from < 13 * 60) {
        const l = meal('noon');
        if (!l) say('không có bữa trưa'); else if (l.from < 660 || l.from > 810) say(`ăn trưa lúc ${l.from / 60}`);
      }
      if (rows.filter((e) => e.kind === 'home' && e.moved).length > 1) say('nhận phòng hai lần');
      const d = meal('eve');
      if (!d && i < days.length - 1) say('không có bữa tối');
      if (d && d.from > 20 * 60) say('ăn tối quá muộn');
      // Mọi nơi ghé trong dữ liệu đều có mặt, và thời gian đi với chơi chừa đủ chỗ nghỉ
      days[i].forEach((x) => { if (x.id && !rows.some((e) => e.x === x)) say(`thiếu ${x.id}`); });
      const busy = rows.reduce((n, e) => n + (['go', 'home'].includes(e.kind) ? e.to - e.from : e.kind === 'stop' ? e.stay : 0), 0);
      if (busy > 660) say(`đi và chơi ${(busy / 60).toFixed(1)} giờ`);
      // Đi đường dài từ sáng thì phải ăn sáng xong mới lên xe
      const ride = rows.find((e) => e.kind === 'go');
      if (ride?.min >= 90 && rows[0].from >= 360 && ride.from < meal('am').to) say('chưa ăn sáng đã lên xe');
      rows.forEach((e) => { if (e.night && !NGU_DOC_DUONG[e.night] && !REGIONS.some((r) => r.id === e.night)) say(`nơi ngủ lạ ${e.night}`); });
    });
    // Giờ ghi cho khách là cỡ chừng theo từng buổi: tròn nửa tiếng, buổi sau không bắt đầu trước khi buổi trước xong, không sót việc nào
    const parts = (tag, days) => clockOf(days, info).forEach((rows, i) => {
      const ps = partsOf(rows), say = (x) => out.push(`${tag} ngày ${i + 1}: ${x}`);
      if (ps.reduce((n, p) => n + p.rows.length, 0) !== rows.length) say('chia buổi bị sót việc');
      ps.forEach((p, n) => {
        if (p.from % 30 || p.to % 30) say(`buổi ${p.part} không tròn nửa tiếng`);
        if (p.to <= p.from) say(`buổi ${p.part} không có khoảng giờ`);
        if (n && p.from < ps[n - 1].to) say(`buổi ${p.part} chồng giờ buổi trước`);
      });
    });
    REGIONS.forEach((r) => plansOf(r.id).forEach((p, i) => { check(`${r.id}#${i}`, p.days); parts(`${r.id}#${i}`, p.days); }));
    routes().forEach((c) => { check(c.id, c.days); parts(c.id, c.days); });
    return out;
  });
  assert.deepEqual(bad, []);
  await open(page, 'chuyen-di.html?c=ha-noi-ninh-binh-ha-long', TRIP);
  assert.equal(await page.locator('.it-day__total').count(), await page.locator('.it .it-day').count());
  // Ngày sang Ninh Bình: ăn sáng ở Hà Nội rồi mới lên xe, xe chạy khoảng 2 giờ
  const day2 = await page.locator('#d2').innerText();
  assert.match(day2, /Ăn ở Hà Nội, trả phòng rồi mới lên đường[\s\S]*Ô tô · khoảng 2 giờ[\s\S]*Tràng An[\s\S]*Nghỉ trưa[\s\S]*Tới Ninh Bình, nhận phòng/);
  // Ngày đổi chỗ ngủ phải nói rõ đêm trước ở đâu, khoảng mấy giờ lên đường, đi bao lâu
  assert.match(day2, /Tối hôm trước ngủ ở Hà Nội, sáng thức dậy và khoảng 8 giờ bắt đầu di chuyển tới Ninh Bình\. Thời gian di chuyển khoảng 2 giờ\./);
  const day3 = await page.locator('#d3').innerText();
  assert.match(day3, /Ninh Bình → Vịnh Hạ Long[\s\S]*cộng lại chừng 4 giờ rưỡi[\s\S]*Tối hôm trước ngủ ở Ninh Bình, sáng thức dậy đi chơi, khoảng 12 giờ rưỡi bắt đầu di chuyển tới Vịnh Hạ Long\. Thời gian di chuyển khoảng 3 giờ rưỡi\./);
  assert.match(day3, /Tam Cốc[\s\S]*Ăn trưa[\s\S]*Ô tô tới Vịnh Hạ Long/);
  // Bữa nào cũng có món gợi ý, bữa trưa và tối ở quán có thêm đặc sản của đúng vùng
  assert.match(day3, /Ăn sáng[\s\S]*Gợi ý món:\s*(Bún mọc|Miến lươn)[\s\S]*Gợi ý món: Dê tái chanh[\s\S]*Nên thử thêm:/);
  assert.match(await page.locator('.it-aside').innerText(), /Mua về làm quà[\s\S]*Hà Nội: Cốm làng Vòng \(tháng 8–10\)[\s\S]*Ninh Bình: Nem Yên Mạc, Rượu Kim Sơn/);
  // Món lạ có câu tả ở lần đầu nhắc tới, món theo mùa có ghi tháng
  assert.match(await page.locator('.it-known:has-text("Ngán nướng")').first().innerText(), /con giống ngao nhưng to hơn/);
  // Món thử thêm chỉ nhắc một lần trong cả lịch
  const extra = await page.$$eval('.it-dish--list', (rows) => rows.filter((x) => x.querySelector('b').textContent.startsWith('Nên thử thêm')).flatMap((x) => [...x.querySelectorAll('.it-chip')].map((c) => c.textContent.trim())));
  assert.ok(extra.length > 2 && new Set(extra).size === extra.length, extra.join(', '));
  assert.equal(await page.locator('.it-eat:not(:has(.it-dish))').count(), await page.locator('.it-eat:has-text("ngay trên tàu")').count());
});

test('Đoạn tóm tắt ở thẻ địa danh không dừng giữa chừng', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  const bad = await page.evaluate(async () => {
    const { PLACES, placeShort } = await import('./js/app/data.js');
    return PLACES.map((p) => placeShort(p, 'vi')).filter((s) => !/[.!?…]["”’)]?$/.test(s));
  });
  assert.deepEqual(bad, []);
});

for (const fest of ['noel', 'tet']) {
  test(`Tuyết và cánh hoa (${fest}) né chữ mà vẫn rơi ở chỗ trống`, async (page) => {
    await page.addInitScript((f) => localStorage.setItem('daoviet.v2.fest', JSON.stringify(f)), fest);
    await open(page, 'index.html', '.fest-fall');
    await page.waitForTimeout(2500);
    const { onText, free } = await page.evaluate(async () => {
      const c = document.querySelector('.fest-fall'), g = c.getContext('2d'), k = c.width / c.clientWidth;
      const texts = ['.hero__title', '.hero__lead', '.hero-search input', '.nav-desktop'].map((s) => document.querySelector(s));
      const ink = (b) => {
        const d = g.getImageData(b.left * k, b.top * k, Math.max(1, b.width * k), Math.max(1, b.height * k)).data;
        let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
        return n / (d.length / 4);
      };
      let onText = 0, free = 0;
      // Đo 16 giây: đo ngắn hơn thì vài bông tuyết bay ngang đúng lúc cũng đủ làm lệch kết quả.
      // Lấy lại vị trí chữ mỗi lần đo, vì trên máy chậm phông chữ tới muộn làm chữ dời chỗ.
      // Vượt ngưỡng thì đo tiếp rồi tính gộp tất cả các lượt, tối đa ba lượt; ngưỡng giữ nguyên.
      for (let i = 0; i < 240 && (i % 80 || i === 0 || onText >= free * 0.4); i++) {
        await new Promise((r) => setTimeout(r, 200));
        const boxes = texts.map((el) => el.getBoundingClientRect());
        onText += boxes.reduce((n, b) => n + ink(b), 0) / boxes.length;
        free += ink({ left: innerWidth * .5, top: innerHeight * .2, width: innerWidth * .3, height: innerHeight * .75 });
      }
      return { onText, free };
    });
    assert.ok(free > 0.01, `chỗ trống gần như không có gì rơi (${free})`);
    assert.ok(onText < free * 0.4, `còn che chữ: ${onText.toFixed(4)} so với ${free.toFixed(4)} ở chỗ trống`);
  }, { viewport: DESKTOP });
}

for (const height of [650, 768]) {
  test(`Trang địa danh: laptop cao ${height}, cuộn đọc bài thì thanh phụ không che bản đồ nhỏ`, async (page) => {
    await open(page, 'dia-danh.html?id=ho-hoan-kiem', '.detail-aside .leaflet-control-zoom-in');
    await page.waitForTimeout(600);
    const box = await page.evaluate(async () => {
      const aside = document.querySelector('.detail-aside');
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, aside.getBoundingClientRect().top + window.scrollY + aside.offsetHeight - window.innerHeight / 2);
      await new Promise((r) => setTimeout(r, 300));
      const at = (sel) => document.querySelector(sel).getBoundingClientRect();
      return { bar: at('.detail-bar').bottom, map: at('.detail-aside .mini-map').top };
    });
    assert.ok(box.map >= box.bar, `mép trên bản đồ ở ${Math.round(box.map)}, mép dưới thanh phụ ở ${Math.round(box.bar)}`);
  }, { viewport: { width: 1366, height } });
}

test('Trang vùng: nơi thuộc hai nhóm hiện ở cả hai khi lọc', async (page) => {
  await open(page, 'vung-dat.html?r=da-lat', '[data-grp="urban"]');
  await page.locator('[data-grp="urban"]').click();
  const links = await page.locator('#st-grid [data-in]:not([hidden]) .place-card__title').evaluateAll((els) => els.map((x) => new URL(x.href).searchParams.get('id')));
  assert.deepEqual(links.sort(), ['cho-da-lat', 'ho-than-tho', 'lamvien', 'xuanhuong']);
  assert.match(await page.locator('[data-grp="urban"]').innerText(), / 4$/);
});

test('La bàn: đi 1 ngày thì chỉ gợi ý nơi gần, nút lịch trình mở kiểu đi vừa số ngày', async (page) => {
  await open(page, 'index.html', '#cp-from');
  await page.locator('#cp-from').selectOption('dong-nai');
  await page.locator('#cp-days').selectOption('1');
  await page.locator('[data-cp-pace="slow"]').click();
  const text = (await page.locator('.compass__reg-item').allInnerTexts()).join(' ');
  const far = [...text.matchAll(/khoảng (\d+) km/g)].map((m) => Number(m[1])).filter((km) => km > 130);
  assert.deepEqual(far, [], text);
  const worst = await page.evaluate(async () => {
    const [{ topRegions }, { REGIONS }] = await Promise.all([import('./js/app/reco.js'), import('./js/app/data.js')]);
    // Nơi đứng đầu cho chuyến 1 ngày, xuất phát từ bất kỳ vùng nào trên đất liền, phải là chỗ gần
    return REGIONS.map((r) => [r.id, topRegions({ from: r.id, days: 1, pace: 'mid', interests: [], month: 12, budget: 'any' }, 1)[0]])
      .filter(([, x]) => (x.reasons.find((y) => y.k === 'why.km')?.v.n || 0) > 130).map(([id, x]) => `${id} → ${x.r.id}`);
  });
  assert.deepEqual(worst, []);
  const href = await page.locator('.compass__results a[href*="chuyen-di.html"]').first().getAttribute('href');
  await open(page, href.replace('./', ''), '.it .it-day');
  assert.equal(await page.locator('.it-day').count(), 1);
});

test('Lịch trình trên laptop: tới từ liên kết có sẵn vùng thì thấy lịch trình ngay màn đầu, vẫn mở lại được danh sách vùng', async (page) => {
  await open(page, 'chuyen-di.html?r=da-lat', TRIP);
  const top = await page.locator('#it-top h2').boundingBox();
  assert.ok(top.y + top.height < 768, `tên lịch trình ở ${Math.round(top.y)}`);
  assert.equal(await page.locator('.it-pick__chips').isVisible(), false);
  await page.locator('#it-pick-all').click();
  assert.equal(await page.locator('.it-pick__chips').isVisible(), true);
}, { viewport: { width: 1366, height: 768 } });

test('Mục lục vùng: rê chuột nhanh lúc mạng chậm thì ảnh vẫn là của đúng nơi đang chỉ', async (page) => {
  await page.route('**/img/h/**', async (route) => { await new Promise((done) => setTimeout(done, 900)); await route.continue().catch(() => {}); });
  await open(page, 'index.html', '#r-preview-frame');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.region-index').scrollIntoView(); });
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(() => [...document.querySelectorAll('[data-preview-r]')].map((a) => [a.dataset.previewR, a.getBoundingClientRect()])
    .filter(([, q]) => q.top > 90 && q.bottom < innerHeight).map(([id, q]) => [id, q.left + 200, q.top + q.height / 2]));
  assert.ok(rows.length >= 3);
  const heroes = await page.evaluate(async () => Object.fromEntries((await (await fetch('./data/regions.json')).json()).map((r) => [r.id, r.hero])));
  for (const [id, x, y] of [...rows, ...rows.toReversed()]) {
    await page.mouse.move(x, y);
    const now = await page.evaluate(() => { const f = document.getElementById('r-preview-frame'); return [f.style.background, ...[...f.querySelectorAll('img')].map((i) => i.src)]; });
    assert.ok(now.every((s) => s.includes(`/${heroes[id]}.webp`)), `${id}: ${now}`);
  }
  await page.waitForSelector('#r-preview-frame img');
}, { viewport: { width: 1366, height: 768 } });

test('Gửi link lên Zalo, Facebook có tên, mô tả và ảnh xem trước', async (page) => {
  for (const name of ['index', 'kham-pha', 'ban-do', 'chuyen-di', 'dia-danh', 'vung-dat', 'yeu-thich', 'lienhe', 'ghi-cong', 'chinh-sach', 've-dao-viet', 'di-doan', 'da-lat-2-ngay-1-dem']) {
    const html = await (await page.request.get(new URL(`${name}.html`, BASE).href)).text();
    for (const tag of ['og:title', 'og:description', 'og:image']) assert.match(html, new RegExp(`property="${tag}" content="[^"]{8,}"`), `${name}: ${tag}`);
  }
  assert.equal((await page.request.get(new URL('images/brand/chia-se.jpg', BASE).href)).status(), 200);
});

test('Bản đồ trên điện thoại: nút phóng to và định vị không đè lên cụm ghim hay tên vùng', async (page) => {
  await open(page, 'ban-do.html', '.map-bubble');
  // Việt Nam được tô nổi, phần tô hiện thật trên màn hình; Hoàng Sa, Trường Sa có đảo cùng màu
  const land = await page.evaluate(() => {
    const path = [...document.querySelectorAll('.leaflet-nuoc-pane path')].filter((p) => p.getAttribute('fill') === '#ffc233');
    return { width: document.querySelector('.leaflet-nuoc-pane svg').getBoundingClientRect().width, main: Math.max(...path.map((p) => p.getBoundingClientRect().height)), dots: path.length };
  });
  assert.ok(land.width > 300 && land.main > 200 && land.dots >= 20, JSON.stringify(land));
  await page.waitForTimeout(600);
  const hit = await page.evaluate(() => {
    const box = (e) => e.getBoundingClientRect();
    const btns = [...document.querySelectorAll('.map-canvas .leaflet-bar')].map(box);
    return [...document.querySelectorAll('.map-bubble__n, .map-bubble__name')].filter((e) => btns.some((b) => { const q = box(e); return q.left < b.right && b.left < q.right && q.top < b.bottom && b.top < q.bottom; })).map((e) => e.textContent);
  });
  assert.deepEqual(hit, []);
}, { viewport: { width: 390, height: 844 } });

test('Địa danh Đà Lạt giữ dòng giới thiệu dưới tên khi đổi ngôn ngữ; tóm tắt trên thẻ là câu trọn vẹn', async (page) => {
  for (const lang of ['en', 'zh', 'ko', 'ja']) {
    await open(page, `dia-danh.html?id=xuanhuong&lang=${lang}`, '#dt-sub');
    await page.waitForFunction(() => document.getElementById('dt-sub').textContent.length > 5);
  }
  await open(page, 'kham-pha.html?r=da-lat&lang=vi', '.place-card');
  const cut = (await page.locator('.place-card').allInnerTexts()).filter((x) => x.trim().endsWith('…'));
  assert.ok(cut.length <= 1, cut.join('\n'));
});

test('Chân trang có câu hoa hồng và chính sách bảo mật; trang Liên hệ có email bấm được, 5 ngôn ngữ', async (page) => {
  const seen = new Set();
  for (const lang of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await open(page, `chinh-sach.html?lang=${lang}`, '.doc h2');
    assert.equal(await page.locator('.doc h2').count(), 6);
    assert.equal(await page.locator('.site-footer a[href="./chinh-sach.html"]').count(), 1);
    seen.add(await page.locator('.site-footer__aff').innerText());
    seen.add(await page.locator('.doc').innerText());
  }
  assert.equal(seen.size, 10);
  assert.ok(seen.has('Dạo Việt có thể nhận hoa hồng khi bạn đặt dịch vụ qua liên kết tiếp thị trên trang.'));
  await open(page, 'lienhe.html?lang=vi', '.contact-card');
  assert.ok(await page.locator('main a[href="mailto:hoangminh206bh@gmail.com"]:visible').count() >= 2);
});

/** Trang Đà Lạt: các khoản tiền đang hiện và tổng cộng lại từ từng dòng */
const readBill = (page) => page.evaluate(() => {
  const num = (s) => { if (s === 'chưa có giá') return [0, 0]; const n = s.replace('đ', '').split('–').map((x) => Number(x.replaceAll('.', ''))); return [n[0], n[n.length - 1]]; };
  const rows = [...document.querySelectorAll('.tc-line li')].map((li) => ({ name: li.querySelector('span').firstChild.textContent, sum: num(li.querySelector('b').textContent), src: li.querySelector('a')?.href, text: li.querySelector('small').textContent }));
  const mil = (v) => (Math.round(v / 1e5) / 10).toLocaleString('vi-VN');
  // Khoản khách tự điền ở "Chưa cộng", và mục khách nhập cả mục thì thay cho các dòng bên trong
  const own = [...document.querySelectorAll('.tc-blank input')].reduce((n, el) => n + Number(el.value.replace(/\D/g, '')), 0);
  const lines = [...document.querySelectorAll('.tc-line')].map((el) => {
    const typed = Number(el.querySelector('input').value.replace(/\D/g, ''));
    return typed ? [typed, typed] : [...el.querySelectorAll('li > b')].map((x) => num(x.textContent)).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
  });
  const [lo, hi] = lines.reduce((a, r) => [a[0] + r[0], a[1] + r[1]], [own, own]);
  return { rows, lo, hi, want: mil(lo) === mil(hi) ? mil(lo) : `${mil(lo)}–${mil(hi)}`, shown: document.getElementById('tc-sum').textContent };
});

test('Trang Đà Lạt tự tính tiền: đổi số người, chỗ ngủ, nơi ghé thì tổng đổi theo và luôn bằng tổng các dòng; dòng nào có giá cũng có nguồn', async (page) => {
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi', '.tc-day');
  const seen = [];
  const check = async (what) => {
    const b = await readBill(page);
    assert.equal(b.shown, b.want, what);
    b.rows.filter((r) => !/bạn nhập/.test(r.text) && r.sum[1]).forEach((r) => { assert.match(r.src || '', /^https:/, r.name); });
    seen.push(b);
    return b;
  };
  assert.match(await page.locator('.tc-bill__note').innerText(), /Giá xem ngày \d{2}\/\d{2}\/\d{4}/);
  const first = await check('mặc định');
  assert.ok(first.rows.length >= 12);
  await page.click('[data-step="n"][data-by="1"]');
  await page.click('[data-step="k"][data-by="1"]');
  assert.ok((await check('thêm người')).lo > first.lo);
  const names = (b) => b.rows.map((r) => r.name).join();
  assert.equal(await page.locator('.tc-odd:not(:empty)').count(), 0);
  const pick = (name, value) => page.locator(`[name="${name}"][value="${value}"]`);
  await pick('p', 'datanla').check({ force: true });
  assert.match(names(await check('thêm Datanla')), /Datanla/);
  await pick('p', 'langbiang').uncheck({ force: true });
  assert.doesNotMatch(names(await check('bỏ Langbiang')), /Langbiang|Radar/);
  await pick('p', 'thunglungtinhyeu').check({ force: true });
  const bikeOf = (b) => b.rows.find((r) => r.name === 'Thuê xe máy').sum;
  const usual = bikeOf(await check('cuối tuần'));
  await pick('g', 'le').check({ force: true });
  assert.deepEqual(bikeOf(await check('ngày lễ')), [usual[0] * 1.3, usual[1] * 1.5]);
  assert.equal(await page.locator('#tc-min').textContent(), 'ít nhất ');
  await pick('g', 'thuong').check({ force: true });
  // Vé đi, vé về là hai dòng riêng; chưa có giá thì nói rõ, bấm là tới ô nhập
  const back = page.locator('[data-line="way"] li').nth(1);
  assert.match(await page.locator('#tc-state').innerText(), /Chưa gồm vé xe khách chiều về/);
  await page.click('[data-line="way"] summary');
  assert.match(await back.innerText(), /chiều về[\s\S]*chưa có giá/);
  await back.locator('[data-jump="tc-ve"]').click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tc-ve');
  // Tới sớm, tới trễ chỉ là lời nhắc trong lịch, không phải thứ phải chọn trước
  assert.equal(await page.locator('[name="s"]').count(), 0);
  assert.equal(await page.locator('select[name="den"]').isVisible(), false);
  assert.match(await page.locator('.tc-heed').innerText(), /LaRita Dalat thu thêm 575\.000đ[\s\S]*Tới trễ/);
  await pick('o', 'khac').check({ force: true });
  await page.fill('#tc-gp', '900000');
  await page.fill('#tc-ve', '20000');
  assert.match(await page.locator('#tc-odd-ve').innerText(), /200\.000–550\.000đ/, 'giá lạ thì nhắc, vẫn cho nhập');
  await check('giá lạ');
  await page.fill('#tc-ve', '300000');
  assert.equal(await page.locator('#tc-odd-ve').innerText(), '');
  assert.ok((await check('tự nhập giá')).rows.some((r) => r.sum[0] === 900000));
  // Điền khoản còn thiếu, nhập lại cả một mục, đặt mức định chi: gõ từng số vẫn giữ con trỏ trong ô
  const missing = async () => Number((await page.locator('#tc-state').innerText()).match(/\d+/)?.[0] || 0);
  const before = await missing(), plain = (await readBill(page)).lo;
  await page.locator('#tc-them-cafe').pressSequentially('250000');
  assert.equal(await page.locator('#tc-them-cafe').inputValue(), '250.000');
  assert.equal((await check('điền cà phê')).lo, plain + 250000);
  assert.equal(await missing(), before - 1);
  await page.click('[data-line="eat"] summary');
  await page.locator('#tc-own-eat').pressSequentially('1500000');
  assert.equal(await page.locator('#tc-own-eat').inputValue(), '1.500.000');
  const eaten = await check('nhập cả mục ăn uống');
  await page.fill('#tc-ns', String(eaten.hi + 1000000));
  assert.match(await page.locator('#tc-ns-say').innerText(), /Còn dư 1/);
  await page.fill('#tc-ns', String(eaten.lo - 1000000));
  assert.match(await page.locator('#tc-ns-say').innerText(), /Vượt 1/);
  await pick('x', 'rieng').check({ force: true });
  assert.doesNotMatch(names(await check('đi xe nhà')), /xe khách|xe máy/i);
  // Ô tô: chọn cỡ xe thì số xe và tiền đổi theo
  await pick('x', 'san').check({ force: true });
  await pick('d', 'oto').check({ force: true });
  await page.click('[data-step="n"][data-by="1"]');
  await page.click('[data-step="n"][data-by="1"]');
  assert.match((await check('xe 4 chỗ')).rows.find((r) => /4 chỗ/.test(r.name)).text, /× 2 xe/);
  await pick('c', '7').check({ force: true });
  const car7 = (await check('xe 7 chỗ')).rows.find((r) => /7 chỗ/.test(r.name));
  assert.match(car7.text, /× 1 xe/);
  assert.deepEqual(car7.sum, [2000000, 2400000]);
  assert.doesNotMatch(await page.locator('#tc-blank').innerText(), /Thuê .* xe/);
  await pick('x', 'bay').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await pick('x', 'bay').check({ force: true });
  assert.match(names(await check('đi máy bay')), /Xe buýt sân bay/);
  // Gửi link cho bạn đi cùng: mở lại vẫn đúng các lựa chọn
  const last = seen.at(-1);
  await page.reload();
  await page.waitForSelector('.tc-day');
  assert.equal((await readBill(page)).lo, last.lo);
  // Mở lại từ link trống: còn nguyên lựa chọn lần trước, bấm làm lại thì về ban đầu
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi', '.tc-again');
  assert.equal((await readBill(page)).lo, last.lo);
  await page.click('.tc-again [data-reset]');
  assert.equal((await readBill(page)).lo, first.lo);
  for (const from of ['vung-dat.html?r=da-lat&lang=vi', 'chuyen-di.html?r=da-lat&lang=vi']) {
    await open(page, from, 'a[href="./da-lat-2-ngay-1-dem.html"]');
  }
  await open(page, 'chuyen-di.html?r=da-lat&lang=en', '.it-days');
  assert.equal(await page.locator('a[href="./da-lat-2-ngay-1-dem.html"]').count(), 0);
});

test('Lịch Đà Lạt chia theo buổi, không ghi giờ từng phút; ngày càng đông thì đi lại, xếp hàng càng lâu và ghé được ít nơi hơn; nơi không kịp thì không cộng vé', async (page) => {
  const all = ['xuanhuong', 'lamvien', 'nhathotho', 'cap-treo-da-lat', 'truclam', 'langbiang', 'datanla', 'thunglungtinhyeu', 'thac-prenn', 'caudat', 'linhphuoc', 'chodem'];
  const read = async (q) => {
    await open(page, `da-lat-2-ngay-1-dem.html?lang=vi&${q}`, '.tc-day');
    const r = await page.evaluate(() => ({
      parts: [...document.querySelectorAll('.tc-part')].map((el) => ({
        name: el.querySelector('h4').firstChild.textContent.trim(), text: el.textContent,
        ids: [...el.querySelectorAll('strong a')].map((a) => a.textContent),
        load: Object.fromEntries([...el.querySelectorAll('.tc-load [data-min]')].map((x) => [x.className, Number(x.dataset.min)])),
      })),
      left: [...document.querySelectorAll('[data-left] strong')].flatMap((x) => x.textContent.split(', ')),
      prenn: document.querySelector('[data-price="thac-prenn"]').textContent,
    }));
    const seen = r.parts.flatMap((x) => x.ids), bill = (await readBill(page)).rows.map((x) => x.name);
    // Giờ có phút lẻ chỉ dành cho quy định của khách sạn (giữ đồ, nhận phòng, trả phòng)
    const exact = r.parts.map((x) => x.text).join(' ').replace(/(giữ đồ từ|nhận khách từ|trả phòng) \d{1,2}:\d{2}/g, '');
    assert.doesNotMatch(exact, /\d:\d{2}/, q);
    r.left.forEach((name) => assert.ok(!bill.includes(name) && !seen.includes(name), `${q}: ${name}`));
    r.parts.filter((x) => /^Trưa|^Chiều/.test(x.name) && /Nhận phòng/.test(x.text)).forEach((x) => assert.match(x.text, /Phòng nhận khách từ 1[34]:00/));
    const sum = (key) => r.parts.reduce((n, x) => n + (x.load[key] || 0), 0);
    return { ...r, seen, go: sum('is-go'), wait: sum('is-wait') };
  };
  for (const way of ['x=dem&o=larita', 'x=dem&o=pine', 'x=sang&o=larita', 'x=rieng&o=pine0']) {
    const [easy, busy, peak] = [await read(`g=thuong&${way}&p=${all.join('.')}`), await read(`g=cuoi&${way}&p=${all.join('.')}`), await read(`g=le&${way}&p=${all.join('.')}`)];
    assert.ok(easy.left.length < peak.left.length && busy.left.length <= peak.left.length, `${way}: ${[easy, busy, peak].map((x) => x.left.length)}`);
    [easy, busy, peak].forEach((x) => assert.equal(x.seen.length + x.left.length, all.length, way));
  }
  const few = 'x=dem&o=larita&p=cap-treo-da-lat.truclam.linhphuoc';
  const [a, b, c] = [await read(`g=thuong&${few}`), await read(`g=cuoi&${few}`), await read(`g=le&${few}`)];
  assert.ok(a.go < b.go && b.go < c.go && a.wait < b.wait && b.wait < c.wait, [a, b, c].map((x) => `${x.go}/${x.wait}`).join());
  assert.equal(a.left.length + b.left.length + c.left.length, 0);
  assert.deepEqual([a.prenn, c.prenn], ['220.000đ', '255.000đ']);
}, { viewport: { width: 390, height: 844 } });

test('Trang Đà Lạt trên điện thoại: chỉ mở bước 1, các bước sau ghi sẵn lựa chọn và bấm là mở; kéo hai màn hình là tới lịch; ô sửa từng dòng chỉ hiện khi bấm', async (page) => {
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi', '.tc-day');
  const folds = () => page.locator('.tc-fold').evaluateAll((els) => els.map((el) => el.open));
  assert.deepEqual(await folds(), [true, false, false, false]);
  assert.match(await page.locator('#muc-di-chuyen summary').innerText(), /Xe đêm/);
  assert.match(await page.locator('#muc-luu-tru summary').first().innerText(), /LaRita/);
  assert.ok(await page.evaluate(() => document.querySelector('#lich-trinh').getBoundingClientRect().top + scrollY) < 844 * 2.2, 'lịch nằm quá sâu');
  await page.locator('#muc-luu-tru > summary').click();
  await page.locator('[name="o"][value="homestay"]').check({ force: true });
  assert.match(await page.locator('#tc-state').innerText(), /Chưa gồm tiền phòng/);
  assert.ok(await page.locator('#tc-gp').isVisible());
  await page.locator('[data-line="eat"] summary').click();
  const box = page.locator('[data-line="eat"] .tc-row-edit input').first();
  assert.equal(await box.isVisible(), false);
  await page.locator('[data-line="eat"] [data-edit-rows]').click();
  await box.fill('200000');
  assert.match(await page.locator('[data-line="eat"] li').first().locator('> b').innerText(), /200\.000đ/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}, { viewport: { width: 390, height: 844 } });

test('Lịch Đà Lạt: chọn ngày thì tự biết cuối tuần hay lễ, giờ tới và giờ về đổi được, nơi nhất định ghé được giữ, có lý do khi không kịp, đổi được thứ tự', async (page) => {
  const names = () => page.evaluate(() => [...document.querySelectorAll('.tc-go strong a')].map((x) => x.textContent));
  const kind = () => page.locator('[name="g"]:checked').inputValue();
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi', '.tc-day');
  for (const [day, want] of [['2027-03-02', 'thuong'], ['2027-03-05', 'cuoi'], ['2027-02-05', 'le']]) {
    await page.fill('#tc-ngay', day);
    assert.equal(await kind(), want, day);
  }
  assert.match(await page.locator('.tc-day h3').first().innerText(), /Thứ Sáu 5\/2/);
  assert.match(await page.locator('#tc-ngay-note').innerText(), /Tết Nguyên đán/);
  // Đủ mọi cách đi, giờ tới, giờ về: không nơi nào mất hay lặp, không chữ hỏng, không buổi nào quá giờ
  const bad = await page.evaluate(async () => {
    const T = await import('./js/app/tinh-chuyen.js'), G = await import('./js/app/gia-da-lat.js'), out = [];
    let i = 0;
    for (const x of Object.keys(T.MODES)) for (const g of Object.keys(G.WHEN)) for (const den of [0, ...T.ARRIVE]) for (const di of [0, ...T.LEAVE]) {
      const st = { ...T.freshState(), x, g, den, di, nd: Object.keys(G.PACES)[i % 3], d: ['may', 'oto', 'khong'][i % 3], tu: i % 5 ? 'hcm' : 'khac' };
      i++;
      const plan = T.schedule(st, 6), seen = plan.days.flat().flatMap((d) => d.rows).filter((r) => r.id).map((r) => r.id);
      const ok = new Set(seen).size === seen.length && seen.length + plan.left.length === st.p.length && !plan.days.flat().some((d) => d.over);
      if (!ok || /undefined|NaN/.test(JSON.stringify([plan.days, T.bill(st, plan)]))) out.push([x, g, den, di].join());
    }
    return { out, i };
  });
  assert.ok(bad.i > 800);
  assert.deepEqual(bad.out, []);
  // Nơi không kịp có lý do và cách gỡ; bấm vào thì nơi đó có trong lịch
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi&g=cuoi&p=xuanhuong.lamvien.cap-treo-da-lat.truclam.linhphuoc.datanla.dinh.thac-prenn.langbiang.chodem', '[data-fix]');
  const wanted = page.locator('[data-left]').first(), who = (await wanted.locator('strong').innerText()).split(', ')[0];
  assert.ok((await wanted.locator('small').innerText()).length > 10);
  await wanted.locator('[data-fix]').click();
  assert.ok((await names()).includes(who), who);
  assert.equal(await page.locator(`.tc-star[aria-pressed="true"][aria-label*="${who}"]`).count(), 1);
  // Đánh sao một nơi đang bị loại rồi bỏ sao
  await page.locator('[data-star="xuanhuong"]').click();
  assert.match(page.url(), /[?&.=]xuanhuong/);
  // Bấm Đổi rồi chọn buổi khác, giữ nguyên sau khi tải lại, rồi trả về cho trang xếp
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi&g=cuoi', '.tc-day');
  const auto = await names();
  await page.locator('[data-swap]').first().click();
  await page.locator('#tc-sheet [data-pick]').first().click();
  const mine = await names();
  assert.notDeepEqual(mine, auto);
  assert.deepEqual([...mine].sort(), [...auto].sort());
  await page.reload();
  await page.waitForSelector('.tc-mine');
  assert.deepEqual(await names(), mine);
  // Dồn hết vào buổi đầu thì trang báo quá giờ chứ không tự bỏ nơi nào
  const crammed = await page.evaluate(() => {
    const u = new URL(location.href), [head, body] = u.searchParams.get('xep').split(':'), lists = body.split('_');
    u.searchParams.set('xep', `${head}:${[lists.flatMap((x) => x.split('.')).filter(Boolean).join('.'), ...lists.slice(1).map(() => '')].join('_')}`);
    return u.href;
  });
  await page.goto(crammed);
  await page.waitForSelector('.tc-over');
  assert.match(await page.locator('.tc-over').first().innerText(), /Quá giờ chừng/);
  assert.equal((await names()).length, auto.length);
  await page.click('[data-auto]');
  assert.deepEqual(await names(), auto);
  assert.match(await page.locator('.tc-gmap').first().getAttribute('href'), /^https:\/\/www\.google\.com\/maps\/dir\//);
});

test('Lịch Đà Lạt trên điện thoại: bấm gợi ý là vào đúng buổi đó và giữ thứ tự đã xếp; bấm Đổi thì chọn buổi, bỏ và hoàn tác được; phải đủ hai ngày mới lưu hồ sơ', async (page) => {
  const slots = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.tc-part[data-slot]')].map((el) => [el.dataset.slot, [...el.querySelectorAll('[data-at]')].map((x) => x.dataset.at)])));
  // Đo từ đúng lúc bấm: công cụ có thể tự cuộn cho nút ra khỏi thanh đầu trang rồi mới bấm, đoạn cuộn đó không phải do web
  const jumped = (sel) => page.evaluate((q) => Math.abs(document.querySelector(q).getBoundingClientRect().top - window.pressedAt[q]), sel);
  const watch = (sel) => page.evaluate((q) => {
    window.pressedAt = {};
    for (const type of ['click', 'change']) addEventListener(type, () => { window.pressedAt[q] = document.querySelector(q).getBoundingClientRect().top; }, { capture: true, once: true });
  }, sel);
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi', '.tc-day');
  assert.match(await page.locator('#tc-state').innerText(), /Chưa chọn ngày tới, ngày rời/);
  assert.equal(await page.locator('.tc-date.is-need').count(), 2);
  assert.ok(await page.locator('#tc-save-draft').evaluate((el) => el.disabled));
  await page.fill('#tc-ngay', '2027-03-08');
  assert.match(await page.locator('#tc-ngay-note').innerText(), /Thứ Hai 8\/3, lên xe tối Chủ Nhật 7\/3/);
  assert.ok(await page.locator('#tc-save-draft').evaluate((el) => el.disabled), 'còn thiếu ngày rời');
  await page.fill('#tc-ngay-ve', '2027-03-11');
  assert.equal(await page.locator('.tc-date.is-need').count(), 0);
  assert.equal(await page.locator('#tc-save-draft').evaluate((el) => el.disabled), false);
  // Đổi buổi một nơi, rồi bấm lần lượt gợi ý ở mọi buổi trống
  await page.locator('[data-swap]').first().click();
  await page.locator('#tc-sheet [data-pick]').last().click();
  let now = await slots();
  for (let i = 0; i < 6 && await page.locator('[data-add-place]').count(); i++) {
    const chip = page.locator('[data-add-place]').first(), { addPlace: id, to } = await chip.evaluate((el) => ({ ...el.dataset }));
    await watch(`[data-slot="${to}"]`);
    await chip.click();
    const off = await jumped(`[data-slot="${to}"]`);
    assert.ok(off < 3, `thêm ${id}: màn hình nhảy ${off}px`);
    const next = await slots();
    assert.deepEqual(next, { ...now, [to]: [id] });
    now = next;
  }
  // Bảng Đổi: nằm gọn trong màn hình, nút đủ to, chọn xong tự đóng và cuộn tới nơi vừa đổi
  const sheet = page.locator('#tc-sheet'), toast = page.locator('#tc-toast'), id = now[Object.keys(now).at(-1)][0];
  const inView = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height > 0; });
  await page.locator(`[data-swap="${id}"]`).click();
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((x) => x.finished)));
  const small = await sheet.locator('button').evaluateAll((els) => els.filter((el) => el.offsetHeight < 44 || el.offsetWidth < 44).length);
  assert.equal(small, 0, 'nút trong bảng quá nhỏ');
  assert.ok(await sheet.evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1 && el.scrollWidth <= el.clientWidth));
  await page.keyboard.press('Escape');
  assert.equal(await sheet.evaluate((el) => el.open), false);
  assert.deepEqual(await slots(), now);
  await page.locator(`[data-swap="${id}"]`).click();
  const pick = sheet.locator('[data-pick]').first(), to = await pick.getAttribute('data-pick');
  await pick.click();
  assert.equal(await sheet.evaluate((el) => el.open), false);
  assert.ok((await slots())[to].includes(id));
  await page.waitForFunction((x) => { const r = document.querySelector(`[data-at="${x}"]`).getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight - 60; }, id);
  await page.waitForFunction(() => { const r = document.querySelector('#tc-toast.is-on')?.getBoundingClientRect(); return r && r.bottom < innerHeight && r.top > innerHeight / 2; });
  assert.ok(await inView(toast));
  // Hoàn tác, rồi bỏ, rồi hoàn tác
  await toast.locator('[data-undo]').click();
  assert.deepEqual(await slots(), now);
  await page.locator(`[data-swap="${id}"]`).click();
  await sheet.locator('[data-out]').click();
  assert.ok(!Object.values(await slots()).flat().includes(id));
  assert.equal(await page.locator(`[name="p"][value="${id}"]`).isChecked(), false);
  await toast.locator('[data-undo]').click();
  assert.deepEqual(await slots(), now);
  assert.equal(await page.locator(`[name="p"][value="${id}"]`).isChecked(), true);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}, { viewport: { width: 390, height: 844 } });

test('Đi đông người: chọn xong thì phiếu đổi theo, link mở lại đúng, ghi thêm không nằm trong link, chép được cả bản tiếng Việt', async (page) => {
  await page.addInitScript(() => { window.__copied = ''; navigator.clipboard.writeText = async (s) => { window.__copied = s; }; });
  await open(page, 'di-doan.html?lang=vi', '#gr-rows dd');
  const sheet = () => page.locator('.gr-sheet').innerText();
  assert.match(await sheet(), /Đi\s+chưa chọn/);
  await page.locator('[name="d"][value="cty"]').check({ force: true });
  await page.fill('#gr-n', '60');
  await page.click('[data-step="k"][data-by="1"]');
  assert.match(await sheet(), /Công ty, 60 người lớn, 1 trẻ em/);
  assert.match(await page.locator('#gr-cars').innerText(), /^Vừa đoàn: 1 xe 45 chỗ, 1 xe 29 chỗ\.$/);
  // Vùng xếp theo thứ tự bấm; từ hai vùng thì có lời nhắc và thêm một câu hỏi
  assert.equal(await page.isVisible('#gr-one'), false);
  await page.locator('[name="v"][value="vung-tau"]').check({ force: true });
  await page.locator('[name="v"][value="da-lat"]').check({ force: true });
  await page.selectOption('#gr-more', 'mui-ne');
  assert.match(await sheet(), /Vũng Tàu → Đà Lạt → Mũi Né/);
  assert.equal(await page.isVisible('#gr-one'), true);
  assert.equal(await page.locator('#gr-asks li').count(), 6);
  assert.match(await page.locator('#gr-cars').innerText(), /Đà Lạt thuê có tài xế khoảng 6,2 – 6,6 triệu/);
  await page.fill('#gr-ngay', '2027-03-15');
  await page.fill('#gr-ve', '2027-03-12');
  assert.match(await page.locator('#gr-date-bad').innerText(), /trước ngày đi/);
  await page.fill('#gr-ve', '2027-03-18');
  assert.equal(await page.locator('#gr-date-bad').innerText(), '');
  assert.match(await sheet(), /4 ngày 3 đêm/);
  await page.fill('#gr-ns', '3500000');
  await page.fill('#gr-them', 'Có 3 người ăn chay <b>thử</b>');
  assert.match(await sheet(), /3\.500\.000đ một người/);
  assert.match(await sheet(), /ăn chay <b>thử<\/b>/);
  await page.click('[data-copy="vi"]');
  await page.waitForFunction(() => /Đã chép/.test(document.querySelector('#gr-said').textContent));
  const text = await page.evaluate(() => window.__copied);
  assert.match(text, /^PHIẾU HỎI GIÁ\nĐoàn: Công ty, 60 người lớn/);
  assert.match(text, /ăn chay/);
  const link = text.match(/https?:\S+$/)[0];
  assert.doesNotMatch(decodeURIComponent(link), /chay/, 'phần ghi thêm lọt vào link');
  assert.doesNotMatch(decodeURIComponent(page.url()), /chay/);
  // Mở lại từ link trong phiếu, đổi sang tiếng Anh thì có thêm nút chép bản tiếng Việt
  await page.goto(link);
  await page.waitForSelector('#gr-rows dd');
  assert.match(await sheet(), /60 người lớn[\s\S]*Vũng Tàu → Đà Lạt → Mũi Né[\s\S]*4 ngày 3 đêm/);
  await page.selectOption('.lang-select', 'en');
  await page.waitForFunction(() => /Quote request/i.test(document.querySelector('.gr-sheet').innerText));
  assert.match(await sheet(), /60 adults, 1 child/);
  await page.click('[data-copy="vi"]');
  await page.waitForFunction(() => /PHIẾU HỎI GIÁ/.test(window.__copied));
  // Bấm quá số vùng tối đa thì các thẻ còn lại khóa, có lời nhắc
  await open(page, 'di-doan.html?lang=vi&v=da-lat.vung-tau.ha-giang.phu-quoc.da-nang.nha-trang.khong-co', '#gr-rows dd');
  assert.equal(await page.locator('[name="v"]:checked').count(), 6);
  assert.equal(await page.locator('#gr-more').isDisabled(), true);
  assert.match(await page.locator('#gr-full').innerText(), /Đã đủ 6 vùng/);
}, { viewport: PHONE });

test('Đi đông người mở được từ lịch trình, trang Đà Lạt, chân trang; trang Về Dạo Việt dẫn đúng chỗ, 5 ngôn ngữ', async (page) => {
  await open(page, 'chuyen-di.html?r=ha-giang&lang=vi', '.it-top__group a');
  assert.equal(await page.getAttribute('.it-top__group a', 'href'), './di-doan.html?v=ha-giang');
  await open(page, 'da-lat-2-ngay-1-dem.html?lang=vi&n=11', '.tc-day');
  assert.equal(await page.isVisible('#tc-group'), false);
  await page.click('[data-step="n"][data-by="1"]');
  assert.equal(await page.isVisible('#tc-group'), true);
  await page.click('#tc-group-link');
  await page.waitForSelector('#gr-rows dd');
  assert.match(await page.locator('.gr-sheet').innerText(), /12 người lớn[\s\S]*Đà Lạt/);
  for (const lang of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await open(page, `ve-dao-viet.html?lang=${lang}`, '.ab-firm');
    assert.equal(await page.locator('.ab-card').count(), 4, lang);
    assert.doesNotMatch(await page.locator('main').innerText(), /undefined|NaN|\{[a-z]+\}/, lang);
    assert.equal(await page.locator('.site-footer a[href="./ve-dao-viet.html"], .site-footer a[href="./di-doan.html"]').count(), 2);
    await open(page, `di-doan.html?lang=${lang}&v=da-lat.vung-tau&n=1&k=1&ngay=2027-03-12&ve=2027-03-13&ns=1000000`, '#gr-rows dd');
    assert.doesNotMatch(await page.locator('main').innerText(), /undefined|NaN|Invalid|\{[a-z]+\}/, lang);
    if (lang !== 'vi') assert.doesNotMatch((await page.locator('#gr-form').innerText()).replace('Lâm Đồng Tours', ''), /[ăơưạảấầẩẫậắằẳẵặẹẻẽềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, `${lang} còn chữ Việt`);
  }
  await open(page, 'lienhe.html?type=partner&lang=vi', '#contact-type');
  assert.equal(await page.inputValue('#contact-type'), 'Công ty du lịch');
});

test('Trang địa danh, trang vùng và trang chủ có dữ liệu tên, ảnh, toạ độ cho máy tìm kiếm', async (page) => {
  const read = (sel) => page.evaluate((s) => JSON.parse(document.querySelector(s).textContent), sel);
  await open(page, 'index.html?lang=vi', 'head script[type="application/ld+json"]');
  assert.equal((await read('script[type="application/ld+json"]')).name, 'Dạo Việt');
  await open(page, 'dia-danh.html?id=tuyenlam&lang=vi', '#dv-ld');
  const place = await read('#dv-ld');
  assert.equal(place['@type'], 'TouristAttraction');
  assert.ok(place.geo.latitude > 11 && place.geo.latitude < 13 && place.url.endsWith('dia-danh.html?id=tuyenlam') && place.image.endsWith('img/h/tuyenlam.webp'));
  await open(page, 'vung-dat.html?r=ha-giang&lang=vi', '#dv-ld');
  const region = await read('#dv-ld');
  assert.equal(region.name, 'Hà Giang');
  assert.match(region.image, /\/DaoViet\/img\/h\/[\w-]+\.webp$|^https:\/\/[^/]+\/img\/h\/[\w-]+\.webp$/);
});

test('Tên trên thẻ trình duyệt đổi theo ngôn ngữ, tải lại vẫn giữ', async (page) => {
  for (const file of ['index', 'kham-pha', 'ban-do', 'chuyen-di', 'yeu-thich', 'lienhe', 'ghi-cong', 'chinh-sach', 've-dao-viet', 'di-doan']) {
    await open(page, `${file}.html?lang=vi`, '.lang-select');
    await page.waitForFunction(() => document.title.includes('Dạo Việt'));
    const vi = await page.title();
    await page.locator('.lang-select').first().selectOption('en');
    await page.waitForFunction((t) => document.title !== t, vi);
    const en = await page.title();
    await open(page, `${file}.html`, '.lang-select');
    await page.waitForFunction((t) => document.title === t, en);
  }
});

test('Trang chủ: tên vùng nằm trong đúng lớp ảnh của vùng đó', async (page) => {
  await open(page, 'index.html', '.journey__layer');
  const rows = await page.locator('.journey__layer').evaluateAll((els) => els.map((e) => ({
    img: e.querySelector('img').getAttribute('src'), name: e.querySelector('.journey__region-name').textContent.trim(), link: e.querySelector('a').getAttribute('href'),
  })));
  assert.equal(rows.length, 4);
  const regions = await page.evaluate(async () => (await (await fetch('./data/regions.json')).json()).map((r) => [r.id, r.hero, r.name]));
  for (const r of rows) {
    const [, hero, name] = regions.find(([id]) => r.link.endsWith('r=' + id));
    assert.equal(name, r.name);
    // Chặng Đà Lạt dùng ảnh hồ Tuyền Lâm vì ảnh đại diện vùng đã mở đầu trang chủ
    assert.ok(r.img.endsWith(`/${name === 'Đà Lạt' ? 'tuyenlam' : hero}.webp`), `${r.name}: ${r.img}`);
  }
}, { locale: 'vi-VN' });

test('Không lưu được yêu thích thì trả lại như cũ và báo', async (page) => {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === 'daoviet.v2.fav') throw new DOMException('đầy', 'QuotaExceededError'); return save.call(this, k, v); };
  });
  await open(page, 'dia-danh.html?id=xuanhuong', '.detail-bar [data-action="fav"]');
  await page.locator('.detail-bar [data-action="fav"]').first().click();
  assert.equal(await page.locator('.detail-bar [data-action="fav"]').first().getAttribute('aria-pressed'), 'false');
  await page.waitForSelector('.toast.is-on');
});

test('Menu điện thoại: xoay sang màn rộng thì tự đóng, menu ẩn không nhận phím Tab', async (page) => {
  await open(page, 'index.html', '#dv-menu-btn');
  assert.equal(await page.locator('#dv-mobile-nav').evaluate((e) => e.inert), true);
  await page.click('#dv-menu-btn');
  assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest('#dv-mobile-nav'))), 'mở menu mà con trỏ không vào menu');
  await page.setViewportSize({ width: 1100, height: 768 });
  await page.waitForFunction(() => !document.querySelector('#dv-mobile-nav').classList.contains('is-open') && document.body.style.overflow === '');
}, { viewport: { width: 768, height: 900 } });

test('Trang vùng: đổi ngôn ngữ vẫn giữ nhóm đang lọc', async (page) => {
  await open(page, 'vung-dat.html?r=da-lat', '[data-grp]');
  await page.locator('[data-grp]').nth(1).click();
  const count = () => page.locator('#st-grid [data-in]:not([hidden])').count();
  const before = await count();
  await page.selectOption('#dv-lang-sel', 'en');
  await page.waitForFunction(() => /Map/.test(document.querySelector('.nav-desktop').textContent));
  await page.waitForSelector('[data-grp][aria-pressed="true"]:not([data-grp=""])', { state: 'attached' });
  assert.equal(await count(), before);
}, { viewport: DESKTOP, locale: 'vi-VN' });

test('Esc chỉ đóng lớp trên cùng khi mở Tìm kiếm trên Xem nhanh', async (page) => {
  await open(page, 'kham-pha.html', '[data-qv-id]');
  await page.locator('[data-qv-id]').first().click();
  await page.waitForSelector('.qv-drawer.is-open');
  await page.keyboard.press('/');
  await page.waitForSelector('dialog.site-search[open]');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog.site-search').evaluate((e) => e.open), false);
  assert.equal(await page.locator('.qv-drawer.is-open').count(), 1);
}, { viewport: DESKTOP });

test('Bản đồ trên điện thoại: khung thông tin nằm gọn trong bản đồ', async (page) => {
  await open(page, 'ban-do.html', '[data-mp-focus]');
  await page.locator('[data-mp-focus]').first().click();
  await page.waitForSelector('.leaflet-popup');
  await page.waitForTimeout(900);
  const [pop, box] = await page.evaluate(() => ['.leaflet-popup-content-wrapper', '#mp-canvas'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.right]; }));
  assert.ok(pop[0] >= box[0] && pop[1] <= box[1], `khung ${pop} ngoài bản đồ ${box}`);
}, { viewport: { width: 390, height: 844 } });

test('La bàn: chọn nơi xuất phát thì chuyến ngắn gợi ý nơi gần', async (page) => {
  await open(page, 'index.html', '#cp-from');
  await page.selectOption('#cp-days', '2');
  for (const [from, far] of [['tp-ho-chi-minh', 'bac'], ['ha-noi', 'nam']]) {
    await page.selectOption('#cp-from', from);
    const ids = await page.locator('.compass__reg-link').evaluateAll((els) => els.map((e) => new URL(e.href).searchParams.get('r')));
    const macro = await page.evaluate(async () => Object.fromEntries((await (await fetch('./data/regions.json')).json()).map((r) => [r.id, r.macro])));
    assert.ok(ids.every((id) => macro[id] !== far && id !== from), `${from}: ${ids}`);
  }
});

test('Khách ở Việt Nam mở lần đầu thấy tiếng Việt dù máy đặt tiếng Anh', async (page) => {
  await open(page, 'index.html', '.hero__title');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'vi');
}, { locale: 'en-US', timezoneId: 'Asia/Ho_Chi_Minh' });

test('Bản đồ: nơi chưa ghim có danh sách riêng, bấm tên thì mở đúng ghim kèm chỉ đường', async (page) => {
  await open(page, 'ban-do.html', '#mp-list button');
  const total = await page.evaluate(async () => { const m = await import('./js/app/data.js'); return [m.PLACES.length, m.PLACES.filter(m.hasCoords).length]; });
  assert.equal(await page.locator('#mp-list > li').count(), total[1]);
  assert.equal(await page.locator('#mp-loose li').count(), total[0] - total[1]);
  for (let i = 0; i < 2; i++) { // bấm lần hai khi bản đồ đang đứng đúng chỗ vẫn phải mở được
    await page.locator('#mp-list button').nth(4).click();
    await page.locator('.leaflet-popup').waitFor();
    assert.match(await page.locator('.leaflet-popup a[target="_blank"]').getAttribute('href'), /google\.com\/maps\/dir/);
    await page.waitForTimeout(700);
    await page.locator('.leaflet-popup-close-button').click();
    await page.locator('.leaflet-popup').waitFor({ state: 'detached' });
  }
});

test('Lịch trình: mọi kiểu đi và cung nối nhiều vùng đều dựng được, đủ 5 ngôn ngữ', async (page) => {
  await open(page, 'chuyen-di.html', TRIP);
  const bad = await page.evaluate(async () => {
    const { plansOf, routes, planCount } = await import('./js/app/lich-trinh.js');
    const { REGIONS, placeById } = await import('./js/app/data.js');
    const out = [];
    const check = (tag, name, days, home) => {
      if (name.length !== 5 || name.some((x) => !x)) out.push(`${tag}: tên thiếu ngôn ngữ`);
      if (!days.length) out.push(`${tag}: không có ngày nào`);
      const seen = new Set();
      days.flat().forEach((x) => {
        const five = x.eat || x.note;
        if (five) { if (five.length !== 5 || five.some((v) => !v)) out.push(`${tag}: câu thiếu ngôn ngữ ${five[0]}`); return; }
        const p = placeById(x.id);
        if (!p) out.push(`${tag}: không có địa danh ${x.id}`);
        else if (home && p.r !== home) out.push(`${tag}: ${x.id} thuộc vùng khác`);
        if (home !== 'ha-giang' && seen.has(x.id)) out.push(`${tag}: lặp ${x.id}`);
        seen.add(x.id);
      });
    };
    REGIONS.forEach((r) => plansOf(r.id).forEach((p, i) => check(`${r.id}#${i}`, p.name, p.days, r.id)));
    routes().forEach((c) => { check(c.id, c.name, c.days); if (c.sub.length !== 5) out.push(`${c.id}: lời giới thiệu`); });
    if (planCount() < 120) out.push(`chỉ còn ${planCount()} lịch trình`);
    return out;
  });
  assert.deepEqual(bad, []);
});

test('Lịch trình: đổi kiểu đi, đổi sang cung nhiều vùng, link mở lại đúng chỗ', async (page) => {
  await open(page, 'chuyen-di.html?r=da-lat', TRIP);
  const days = () => page.locator('.it .it-day').count();
  assert.equal(await days(), 3);
  await page.click('[data-it-plan="1"]');
  assert.equal(await days(), 1);
  assert.match(page.url(), /r=da-lat&v=1/);
  await page.reload();
  await page.waitForSelector(TRIP);
  assert.equal(await days(), 1);
  await page.click('[data-it-tab="route"]');
  const ids = await page.locator('.it-pick__chips [data-it-route]').evaluateAll((els) => els.map((e) => e.dataset.itRoute));
  assert.ok(ids.length >= 20, ids.join());
  for (const id of ids) {
    if (await page.locator('#it-pick-all').count()) await page.locator('#it-pick-all').click(); // chọn xong thì danh sách thu gọn
    await page.locator(`.it-pick__chips [data-it-route="${id}"]`).click();
    await page.waitForFunction((x) => new URLSearchParams(location.search).get('c') === x, id);
    assert.ok(await days() >= 2, id);
    assert.ok(await page.locator('.it-legs li').count() >= 2, `${id} phải đi qua ít nhất hai vùng`);
    assert.doesNotMatch(await page.locator('.it').innerText(), /undefined|NaN|\[object|it\.by\./, id);
  }
  await open(page, 'chuyen-di.html?c=xuyen-viet', TRIP);
  assert.equal(await days(), 14);
});

test('Lịch trình: link cũ vẫn mở được, link trang vùng dẫn đúng vùng', async (page) => {
  for (const old of ['chuyen-di.html?plan=xuanhuong', 'chuyen-di.html?auto=1', 'lap-ke-hoach.html?add=dalat%3Aga']) {
    await open(page, old);
    await page.waitForURL(/chuyen-di\.html/);
    await page.waitForSelector(TRIP);
  }
  await open(page, 'vung-dat.html?r=da-lat', 'main a[href*="chuyen-di.html?r=da-lat"]');
  await page.locator('main a[href*="chuyen-di.html?r=da-lat"]').first().click();
  await page.waitForSelector(TRIP);
  assert.match(await page.locator('.it h2').first().innerText(), /Đà Lạt/);
});

test('Nhật ký đã gỡ: link cũ về Yêu thích, không trang nào còn dẫn tới', async (page) => {
  await open(page, 'nhat-ky.html');
  await page.waitForURL(/yeu-thich\.html/);
  for (const path of ['index.html', 'yeu-thich.html', 'chuyen-di.html', 'dia-danh.html?id=ga']) {
    await open(page, path, '.site-footer a');
    assert.equal(await page.locator('a[href*="nhat-ky"]').count(), 0, path);
  }
});

const wheelZoom = async (page, sel, dy) => {
  await page.locator(sel).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(500);
  const scale = () => page.locator(`${sel} .leaflet-proxy`).evaluate((e) => Number(/scale\(([\d.e+-]+)\)/.exec(e.style.transform)?.[1] || 0));
  const top = () => page.locator(sel).evaluate((e) => e.getBoundingClientRect().top);
  for (let i = 0, last = null; i < 12; i++) { const y = await top(); if (y === last) break; last = y; await page.waitForTimeout(250); }
  const box = await page.locator(sel).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(150);
  const before = { y: await page.evaluate(() => scrollY), z: await scale() };
  await page.mouse.wheel(0, dy);
  await page.waitForTimeout(900);
  return { moved: Math.abs(await page.evaluate(() => scrollY) - before.y), ratio: (await scale()) / before.z };
};

test('Lăn chuột trên bản đồ thì phóng to thu nhỏ, trang đứng yên', async (page) => {
  for (const [path, sel] of [['ban-do.html', '#mp-canvas'], ['chuyen-di.html?r=hue', '#it-map']]) {
    await open(page, path, `${sel} .leaflet-proxy`);
    const zoomIn = await wheelZoom(page, sel, -300);
    assert.ok(zoomIn.ratio > 1.5 && zoomIn.moved < 2, `${path}: ${JSON.stringify(zoomIn)}`);
    const zoomOut = await wheelZoom(page, sel, 300);
    assert.ok(zoomOut.ratio < 0.7 && zoomOut.moved < 2, `${path}: ${JSON.stringify(zoomOut)}`);
  }
});

test('Bản đồ nhỏ ở trang địa danh chỉ hiện nơi đó, lăn ra mới thấy nơi khác', async (page) => {
  await open(page, 'dia-danh.html?id=chua-cau-hoi-an', '#dt-minimap .leaflet-proxy');
  const others = () => page.locator('#dt-minimap path.leaflet-interactive').count();
  assert.equal(await page.locator('#dt-minimap .map-pin').count(), 1);
  assert.equal(await others(), 0);
  await page.waitForLoadState('load');
  await wheelZoom(page, '#dt-minimap', 300);
  await page.waitForFunction(() => document.querySelectorAll('#dt-minimap path.leaflet-interactive').length > 50, null, { timeout: 5000 });
  await wheelZoom(page, '#dt-minimap', -900);
  assert.equal(await others(), 0);
});

test('Đầu trang và chân trang cùng màu ở cả ba chế độ', async (page) => {
  for (const mode of ['noel', 'tet', 'off']) {
    await page.goto(BASE + 'kham-pha.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(([k, m]) => localStorage.setItem(k, JSON.stringify(m)), [P + 'fest', mode]);
    await open(page, 'kham-pha.html', '#ex-grid article');
    // Đầu trang đổi màu dần lúc mới mở, đợi chuyển xong rồi mới so
    await page.waitForFunction(() => !document.querySelector('.site-header').getAnimations().length);
    await page.waitForTimeout(600);
    await page.waitForFunction(() => !document.querySelector('.site-header').getAnimations().length);
    const [head, foot] = await page.evaluate(() => ['.site-header', '.site-footer'].map((q) => getComputedStyle(document.querySelector(q)).backgroundColor));
    assert.equal(head, foot, mode);
  }
});

test('Chân trang xếp vùng đúng miền như dữ liệu', async (page) => {
  await open(page, 'index.html', '.site-footer a[href*="vung-dat.html?r="]');
  const cols = await page.evaluate(async () => {
    const macro = Object.fromEntries((await (await fetch('./data/regions.json')).json()).map((r) => [r.id, r.macro]));
    const groups = new Map();
    document.querySelectorAll('.site-footer a[href*="vung-dat.html?r="]').forEach((a) => {
      const box = a.closest('ul') || a.parentElement;
      groups.set(box, [...(groups.get(box) || []), macro[new URL(a.href).searchParams.get('r')]]);
    });
    return [...groups.values()].map((g) => [...new Set(g)]);
  });
  assert.equal(cols.length, 4);
  assert.ok(cols.every((c) => c.length === 1), JSON.stringify(cols));
});

test('Gợi ý điểm dừng đến từ nhiều vùng', async (page) => {
  await open(page, 'index.html', '.compass__results > div li a .text-mute');
  const regions = await page.locator('.compass__results > div li a .text-mute').allTextContents();
  assert.equal(regions.length, 6);
  assert.ok(new Set(regions).size >= 3, regions.join());
});

test('Tìm kiếm nhận cách gõ phổ biến và có nút đặt lại', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  const count = async (q) => {
    await page.fill('#ex-q', q);
    return Number((await page.textContent('#ex-count')).match(/\d+/)[0]);
  };
  for (const q of ['sapa', 'saigon', 'HCM', 'bien da nang', 'cà phê đà lạt', '  hội   an ', 'dalat']) assert.ok(await count(q) > 0, q);
  assert.equal(await count('zzqqxx'), 0);
  assert.ok(await page.isVisible('#ex-reset'));
  await page.click('#ex-reset');
  assert.equal(await page.isVisible('#ex-reset'), false);
  assert.equal(await page.locator('[data-ex-int]').count(), 9);
  await page.click('#ex-more-int');
  assert.equal(await page.locator('[data-ex-int]').count(), 17);
});

test('Xem nhanh nhận con trỏ và trả lại khi đóng', async (page) => {
  await open(page, 'kham-pha.html', '[data-qv-id]');
  await page.locator('[data-qv-id]').first().focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'qv-close');
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(() => document.activeElement.hasAttribute('data-qv-id')));
});

test('Phím mũi tên không kéo trang vùng về đầu', async (page) => {
  await open(page, 'vung-dat.html?r=da-lat', '[data-st-sel]');
  await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
  const y = await page.evaluate(() => scrollY);
  assert.ok(y > 1000);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(700);
  assert.equal(await page.evaluate(() => scrollY), y);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.keyboard.press('ArrowRight');
  await page.waitForURL(/[?&]p=/);
});

for (const [name, path, root] of [['Trang chủ', 'index.html', 'home'], ['Khám phá', 'kham-pha.html', 'explore'], ['Bản đồ', 'ban-do.html', 'map'], ['Lịch trình', 'chuyen-di.html', 'trip'], ['Vùng', 'vung-dat.html?r=hue', 'region'], ['Chi tiết', 'dia-danh.html?id=ga', 'detail'], ['Về Dạo Việt', 've-dao-viet.html', 'about'], ['Đi đông người', 'di-doan.html', 'group']]) {
  test(`${name}: mất dữ liệu thì báo lỗi, không trắng trang`, async (page) => {
    await page.route('**/data/index.json', (r) => r.abort());
    await open(page, path, `#${root}-root [role="alert"]`);
    assert.ok(await page.isVisible(`#${root}-root button`));
  }, { expectErrors: true });
}

test('Khách Pháp thấy tiếng Anh', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
}, { locale: 'fr-FR' });

test('Liên kết ?lang= mở đúng ngôn ngữ', async (page) => {
  await open(page, 'kham-pha.html?lang=zh-Hans', '#ex-grid article');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'zh-Hans');
});

test('Hành trình ven biển đã gỡ: link cũ về trang Vũng Tàu, không trang nào còn dẫn tới', async (page) => {
  await open(page, 'hanh-trinh-ven-bien.html?lang=en&theme=ridge', '#region-root h1');
  assert.ok(page.url().includes('vung-dat.html') && page.url().includes('r=vung-tau'));
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  for (const path of ['index.html', 'vung-dat.html?r=vung-tau', 'kham-pha.html', 'lienhe.html']) {
    await open(page, path, '#dv-footer a');
    assert.equal(await page.locator('a[href*="ven-bien"], a[href*="international"]').count(), 0, path);
  }
});

test('Trang quốc tế đã gỡ: link cũ về đúng địa danh, vùng, giữ ngôn ngữ', async (page) => {
  for (const [qs, sel, want, lang] of [
    ['?lang=en&region=vung-tau&place=bach-dinh', '#detail-root h1', 'dia-danh.html?lang=en&id=bach-dinh', 'en'],
    ['?lang=ja&region=dalat', '#region-root h1', 'vung-dat.html?lang=ja&r=da-lat', 'ja'],
    ['?lang=ko&view=coastal', '#region-root h1', 'vung-dat.html?lang=ko&r=vung-tau', 'ko'],
    ['?lang=vi', '#home-root h1', 'index.html', 'vi'],
  ]) {
    await open(page, `international.html${qs}`, sel);
    assert.ok(page.url().includes(want), page.url());
    assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
  }
});

test('Điện thoại: ô tìm kiếm và thanh dính nằm gọn một hàng', async (page) => {
  await open(page, 'index.html', '#hero-search-form');
  const box = await page.locator('#hero-search-form').boundingBox();
  assert.ok(box.height < 60, `ô tìm kiếm cao ${box.height}`);
  await open(page, 'dia-danh.html?id=xuanhuong', '.detail-bar');
  const bar = await page.locator('.detail-bar').boundingBox();
  assert.ok(bar.height < 60, `thanh dính cao ${bar.height}`);
}, { viewport: PHONE });

test('Trang chủ: La bàn đứng trước hành trình, có 4 vùng đang vào mùa', async (page) => {
  await open(page, 'index.html', '#compass-body select');
  const y = (sel) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().top + scrollY);
  assert.ok(await y('#dv-compass') < await y('#dv-journey'));
  assert.equal(await page.locator('.month-card').count(), 4);
  assert.equal(await page.locator('#hero-resume').count(), 0);
  await page.click('.hero__cta-row a[href="#dv-compass"]');
  await page.waitForFunction(() => Math.abs(document.querySelector('#dv-compass').getBoundingClientRect().top) < 120);
});

test('Khám phá mặc định trộn nhiều vùng; Yêu thích trống có gợi ý bấm tim được', async (page) => {
  await open(page, 'kham-pha.html', '#ex-grid article');
  const regions = await page.locator('#ex-grid article .text-seal').allTextContents();
  assert.ok(new Set(regions.slice(0, 12)).size >= 12, regions.slice(0, 12).join(', '));
  await open(page, 'yeu-thich.html', '#fv-suggest article');
  assert.equal(await page.locator('#fv-suggest article').count(), 6);
  await page.locator('#fv-suggest [data-action="fav"]').first().click();
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k) || '[]').length === 1, P + 'fav');
});

test('Điện thoại: chữ mở đầu không dính mép màn hình', async (page) => {
  for (const [path, sel] of [['index.html', '#home-root h1'], ['vung-dat.html?r=vung-tau', '#region-root h1'], ['dia-danh.html?id=ga', '#detail-root h1']]) {
    await open(page, path, sel);
    assert.ok((await page.locator(sel).boundingBox()).x >= 16, path);
  }
}, { viewport: PHONE });

test('Trang trí Noel, Tết có ở mọi trang, tắt được, "Toàn ảnh" không bị che', async (page) => {
  const shown = (sel) => page.locator(sel).first().isVisible();
  // Lớp tuyết, hoa phủ cả màn hình: đếm điểm ảnh đã vẽ, 0 là không có gì rơi
  const falling = () => page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 500));
    const c = document.querySelector('.fest-fall');
    if (!c || getComputedStyle(c).opacity === '0') return 0;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 16) n += d[i] > 40;
    return n;
  });
  await open(page, 'index.html', '#dv-hero');
  for (const kind of ['noel', 'tet']) {
    if ((await page.evaluate(() => document.documentElement.dataset.fest)) !== kind) await page.click(`.site-header [data-fest-btn="${kind}"]`);
    assert.equal(await page.locator('.site-header [data-fest-btn][aria-pressed="true"]').count(), 1, 'chỉ một nút được bật');
    for (const sel of ['.fest-garland', '.fest-scene', '#dv-hero .fest-corner']) assert.ok(await shown(sel), `${kind}: thiếu ${sel}`);
    assert.ok(await falling() > 100, `${kind}: không có tuyết, hoa rơi`);
    // Minh muốn bớt rối mắt: không treo thêm đồ, không đính hoa lên từng thẻ ảnh hay từng dòng chữ
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('.eyebrow, .place-card__media, .bento-card, .month-card')].filter((e) => getComputedStyle(e, '::before').backgroundImage.includes('/fest/')).length), 0, `${kind}: còn hình trang trí lặp trên thẻ`);
  }
  for (const [path, sel] of [['kham-pha.html', '.page-head'], ['vung-dat.html?r=da-lat', '#dv-stage'], ['dia-danh.html?id=xuanhuong', '#dt-hero']]) {
    await open(page, path, sel);
    assert.ok(await shown('.fest-garland') && await shown('.fest-scene'), `${path}: thiếu trang trí`);
    assert.ok(await falling() > 20, `${path}: không có tuyết, hoa rơi`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path}: tràn ngang`);
  }
  await page.click('#dt-fit');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.fest-garland')).opacity === '0');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.fest-fall')).opacity === '0');
  assert.equal(await falling(), 0, 'tuyết, hoa còn che ảnh khi xem Toàn ảnh');
  await page.click('.site-header [data-fest-btn="tet"]');
  for (const sel of ['.fest-garland', '.fest-scene']) assert.equal(await shown(sel), false, `tắt rồi mà còn ${sel}`);
  assert.equal(await falling(), 0, 'tắt rồi mà còn tuyết, hoa rơi');
});

test('Ghi công ảnh nằm cuối trang, không đè lên ảnh, đủ tác giả và giấy phép', async (page) => {
  for (const [path, author] of [['index.html', 'Steffen Schmitz'], ['vung-dat.html?r=da-lat', 'Nguyên Đoàn'], ['dia-danh.html?id=xuanhuong', 'Duy Nod']]) {
    await open(page, path, '#dv-photo-credits');
    await page.waitForLoadState('networkidle').catch(() => {});
    const root = await page.locator('#home-root, #region-root, #detail-root').first().innerText();
    assert.doesNotMatch(root, /CC BY|CC0|Pexels License|Public Domain/i, `${path}: còn giấy phép hiện sẵn trên trang`);
    const top = await page.locator('#dv-hero, #dv-stage, #dt-hero').first().innerText();
    assert.doesNotMatch(top, /°N|©|Ảnh:|Photo:/, `${path}: còn chữ phụ đè lên ảnh đầu trang`);
    await page.click('#dv-photo-credits summary');
    await page.waitForSelector('#dv-photo-credits .photo-credits__list li');
    const block = page.locator('#dv-photo-credits');
    assert.ok((await block.innerText()).includes(author), `${path}: thiếu ${author}`);
    assert.ok(await block.locator('.photo-credits__list a[href*="licens"]').count() > 0, `${path}: thiếu liên kết giấy phép`);
    assert.ok(await page.evaluate(() => { const b = document.querySelector('#dv-photo-credits').getBoundingClientRect(); return Math.abs(b.bottom - [...document.querySelectorAll('.fest-scene, #dv-footer')].find((e) => e.offsetHeight).getBoundingClientRect().top) < 140; }), `${path}: không nằm cuối trang`);
  }
});

// Tách theo khổ màn hình và ngôn ngữ để chạy song song
for (const viewport of [PHONE, DESKTOP]) for (const lang of ['vi', 'en', 'zh', 'ko', 'ja']) {
  test(`Không tràn ngang, không lỗi JS ở ${viewport.width}px (${lang})`, async (page) => {
    for (const path of ['index.html', 'kham-pha.html', 'ban-do.html', 'chuyen-di.html', 'yeu-thich.html', 'dia-danh.html?id=ga', 'vung-dat.html?r=hue', 've-dao-viet.html', 'di-doan.html?v=da-lat.vung-tau&n=60']) {
      await open(page, `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`, '#dv-footer .site-footer__grid');
      await page.waitForTimeout(80);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, `${path} ${lang} tràn ${over}px`);
    }
  }, { viewport });
}

test('Mỗi vùng có bộ 2 màu trầm + 1 màu nổi, chữ đủ tương phản', async (page) => {
  const regions = require('../data/regions.json');
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const { id, theme: [deep, pop, soft] } of regions) {
    assert.ok(ratio(deep, pop) >= 4.5, `${id}: màu nổi khó đọc trên nền đậm`);
    assert.ok(ratio(deep, soft) >= 7, `${id}: chữ khó đọc trên nền nhạt`);
  }
  await open(page, 'vung-dat.html?r=ha-long', '.stage__title');
  const want = regions.find((r) => r.id === 'ha-long').theme[1];
  assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue('--c-pop')), want);
});

test('Ảnh toàn cảnh giữ đúng tỉ lệ và chỉ lấp vừa khung, không phóng to thêm', async (page) => {
  for (const [path, sel] of [['index.html', '.hero__slide.is-active img'], ['vung-dat.html?r=ha-long', '.stage__main-img'], ['dia-danh.html?id=vinh-ha-long', '#dt-hero-bg img']]) {
    await open(page, path, sel);
    await page.waitForSelector(`${sel}:is(.pano-x, .pano-y)`);
    const m = await page.$eval(sel, (i) => {
      const r = i.getBoundingClientRect(), f = i.parentElement;
      return { ratio: r.width / r.height, natural: i.naturalWidth / i.naturalHeight, fit: Math.min(r.width / f.clientWidth, r.height / f.clientHeight) };
    });
    assert.ok(Math.abs(m.ratio - m.natural) < 0.02, `${path}: ảnh bị méo`);
    assert.ok(m.fit > 0.99 && m.fit < 1.01, `${path}: ảnh bị phóng to hoặc hở khung`);
  }
});

test('Tìm nhanh từ trang địa danh: gõ không dấu, Enter mở đúng nơi, Esc và phím / hoạt động', async (page) => {
  await open(page, 'dia-danh.html?id=thunglungtinhyeu', '[data-dv-search]');
  await page.click('[data-dv-search]');
  await page.fill('#dv-search input', 'sapa');
  assert.match(await page.locator('#dv-search [role=option]').first().innerText(), /Sa Pa/);
  await page.fill('#dv-search input', 'zzzz');
  assert.equal(await page.locator('#dv-search [role=option]').count(), 0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#dv-search[open]').count(), 0);
  await page.keyboard.press('/');
  await page.fill('#dv-search input', 'hon bay canh');
  await page.keyboard.press('Enter');
  await page.waitForURL(/dia-danh\.html\?id=hon-bay-canh/);
}, { viewport: PHONE });

test('Đổi ngôn ngữ từ URL có ?lang= giữ nguyên sau khi F5 và khi chuyển trang', async (page) => {
  await open(page, 'vung-dat.html?r=phan-thiet&lang=ja', '#dv-lang-sel');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ja');
  await page.selectOption('#dv-lang-sel', 'ko');
  await page.waitForFunction(() => document.documentElement.lang === 'ko' && new URLSearchParams(location.search).get('lang') === 'ko');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.drop-cap');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ko');
  assert.equal(await page.inputValue('#dv-lang-sel'), 'ko');
  assert.match(await page.locator('.drop-cap').textContent(), /[\uac00-\ud7af]/);
  await page.locator('#st-rail [data-st-sel]').nth(1).click();
  await page.waitForURL(/[?&]p=/);
  assert.equal(new URL(page.url()).searchParams.get('lang'), 'ko');
  await page.click('.nav-desktop a[href="./index.html"]');
  await page.waitForSelector('#compass-body');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ko');
  assert.match(await page.title(), /[\uac00-\ud7af]/);
});

for (const [lang, htmlLang, scriptRe] of [
  ['zh', 'zh-Hans', /[\u4e00-\u9fff]/],
  ['ko', 'ko', /[\uac00-\ud7af]/],
  ['ja', 'ja', /[\u3040-\u30ff\u4e00-\u9fff]/],
]) {
  test(`Đa ngôn ngữ (${lang}): trang chủ, khám phá, vùng, chi tiết, bản đồ, yêu thích, lịch trình, ghi công`, async (page) => {
    // 1. Trang chủ: tiêu đề tab, La bàn, Tháng này, Hành trình
    await open(page, `index.html?lang=${lang}`, '#compass-body .compass__reg-name');
    assert.equal(await page.evaluate(() => document.documentElement.lang), htmlLang);
    assert.match(await page.title(), scriptRe, `title trang chủ ${lang}`);
    assert.doesNotMatch(await page.title(), /Travel slowly/i);
    for (const sel of ['.compass__reg-link .text-ink-2', '.month-card__note', '.journey__layer .pretty']) {
      const txt = await page.locator(sel).first().textContent();
      assert.match(txt, scriptRe, `${sel} (${lang}): ${txt}`);
    }

    // 2. Trang vùng: Đà Lạt & Phan Thiết (tiêu đề phụ, giới thiệu dài, điểm nhấn, lý do nên đi)
    for (const rid of ['da-lat', 'phan-thiet']) {
      await open(page, `vung-dat.html?r=${rid}&lang=${lang}`, '.drop-cap');
      assert.match(await page.locator('.drop-cap').textContent(), scriptRe, `intro ${rid} ${lang}`);
      assert.match(await page.locator('h2.balance').first().textContent(), scriptRe, `tagline ${rid} ${lang}`);
      assert.match(await page.locator('.highlight-note').first().textContent(), scriptRe, `highlight ${rid} ${lang}`);
    }

    // 3. Trang chi tiết: Hồ Xuân Hương & Bãi Sao (chú thích, giá vé, giờ mở cửa, giới thiệu, trải nghiệm)
    for (const pid of ['xuanhuong', 'bai-sao']) {
      await open(page, `dia-danh.html?id=${pid}&lang=${lang}`, '#dt-story .drop-cap');
      assert.equal(await page.locator('#dt-story .notice').count(), 0, `${pid} ${lang} còn thông báo chưa dịch`);
      assert.match(await page.locator('h1').first().textContent(), scriptRe, `h1 ${pid} ${lang}`);
      assert.match(await page.locator('#dt-story .drop-cap').textContent(), scriptRe, `intro ${pid} ${lang}`);
      assert.match(await page.locator('#dt-quick').textContent(), scriptRe, `quick ${pid} ${lang}`);
      const capCount = await page.locator('#dt-story figcaption').count();
      if (capCount > 0) {
        assert.match(await page.locator('#dt-story figcaption').first().textContent(), scriptRe, `caption ${pid} ${lang}`);
      }
    }

    // 4. Khám phá, Yêu thích, Bản đồ, Lịch trình, Ghi công
    await open(page, `kham-pha.html?lang=${lang}`, '#ex-grid article');
    assert.match(await page.locator('#ex-grid .place-card__title').first().textContent(), scriptRe);
    assert.match(await page.locator('#ex-grid .text-ink-2').first().textContent(), scriptRe);

    await open(page, `yeu-thich.html?lang=${lang}`, '#fv-suggest article');
    assert.match(await page.locator('#fv-suggest .place-card__title').first().textContent(), scriptRe);
    assert.match(await page.locator('#fv-suggest .text-ink-2').first().textContent(), scriptRe);

    await open(page, `ban-do.html?lang=${lang}`, '#mp-list li');
    assert.match(await page.locator('#mp-list li').first().textContent(), scriptRe);

    for (const r of ['r=hue', 'r=ca-mau&v=1', 'c=xuyen-viet']) {
      await open(page, `chuyen-di.html?${r}&lang=${lang}`, '.it .it-day');
      for (const sel of ['.it h2', '.it .it-go', '.it .it-eat']) {
        for (const txt of await page.locator(sel).allTextContents()) assert.match(txt, scriptRe, `${r} ${sel} (${lang}): ${txt}`);
      }
// Tên đường, tên chợ được giữ tiếng Việt trong ngoặc hay trong câu; cả dòng tiếng Việt thì là sót bản dịch
      const left = (await page.locator('.it .it-days, .it .it-top').allInnerTexts()).join('\n').split('\n')
        .filter((x) => /[ăđơưạảấầẩẫậắằẳẵặẹẻẽềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(x) && !scriptRe.test(x));
      assert.deepEqual(left, [], `${r} (${lang}) còn dòng tiếng Việt`);
    }

    await open(page, `ghi-cong.html?lang=${lang}`, '#cr-list li');
    const crNames = await page.locator('#cr-list li > div:first-child > a').allTextContents();
    const crLocalized = crNames.filter((s) => scriptRe.test(s)).length;
    assert.ok(crLocalized >= crNames.length - 5, `Ghi công ${lang}: chỉ ${crLocalized}/${crNames.length} tên được bản địa hóa`);
  });
}

test('Lịch trình chỉ ghi khoảng giờ theo buổi, không ghi giờ sát từng phút, ở cả 5 thứ tiếng', async (page) => {
  const MARK = { vi: /^khoảng \d+ giờ( rưỡi)? đến \d+ giờ( rưỡi)?$/, en: /^around \d+:[03]0–\d+:[03]0$/, zh: /^约 \d+:[03]0–\d+:[03]0$/, ko: /^약 \d+:[03]0~\d+:[03]0$/, ja: /^\d+:[03]0〜\d+:[03]0ごろ$/ };
  for (const [lang, mark] of Object.entries(MARK)) for (const q of ['c=xuyen-viet', 'r=phong-nha&v=2']) {
    await open(page, `chuyen-di.html?${q}&lang=${lang}`, TRIP);
    const parts = await page.locator('.it-slot__name small').allInnerTexts();
    assert.ok(parts.length >= 6, `${q} (${lang}) chỉ thấy ${parts.length} buổi`);
    for (const x of parts) assert.match(x.trim(), mark, `${q} (${lang}): "${x}"`);
    const lines = await page.locator('.it-day__head h3, .it-go, .it-calm, .it-stop__time, .it-eat').allInnerTexts();
    const exact = lines.filter((x) => (lang === 'vi' ? /\d:\d\d/ : /\d:(?![03]0)\d\d/).test(x) || /(^|[^\d.])0 ?(phút|min|分|분)/.test(x));
    assert.deepEqual(exact, [], `${q} (${lang}) còn giờ sát từng phút hoặc "0 phút"`);
  }
});

test('Đầu lịch trình không cắt mất nút khi chữ dài', async (page) => {
  for (const [w, q] of [[900, 'lang=vi&r=phan-thiet&d=4'], [1366, 'lang=vi&r=phan-thiet&d=4'], [1366, 'lang=ja&r=phan-thiet&d=4'], [1024, 'lang=en&c=xuyen-viet']]) {
    await page.setViewportSize({ width: w, height: 768 });
    await open(page, `chuyen-di.html?${q}`, '#it-print');
    const cut = await page.evaluate(() => {
      const box = document.querySelector('.it-top').getBoundingClientRect();
      return [...document.querySelectorAll('.it-top .btn, .it-top p')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.height && (r.bottom > box.bottom + 1 || r.right > box.right + 1);
      }).length;
    });
    assert.equal(cut, 0, `Bị cắt ở ${w}px, ${q}`);
  }
});

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  const run = async ({ name, fn, opts }) => {
    const ctx = await browser.newContext({ viewport: opts.viewport || DESKTOP, locale: opts.locale || 'vi-VN', timezoneId: opts.timezoneId });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Chỉ kiểm mã của site; không phụ thuộc phông chữ và ô bản đồ bên ngoài
    await page.route((u) => !u.href.startsWith(BASE) && u.protocol.startsWith('http'), (r) => r.abort());
    try {
      await fn(page);
      if (!opts.expectErrors) assert.deepEqual(errors, [], 'Lỗi JavaScript');
      console.log(`PASS  ${name}`);
    } catch (e) {
      failed++;
      console.error(`FAIL  ${name}\n      ${String(e.message).split('\n').slice(0, 6).join('\n      ')}`);
    }
    await ctx.close();
  };
  const queue = [...tests];
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
  await browser.close();
  console.log(`\n${tests.length - failed}/${tests.length} đạt`);
  process.exit(failed ? 1 : 0);
})();
