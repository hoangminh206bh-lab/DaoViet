/* J7 shared favorites state, migration, cross-page synchronization, and surface coverage. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../js/personalization-core.js');
const ROOT = path.resolve(__dirname, '..');
const REGION_IDS = ['dalat', 'vung-tau'];

class FakeButton {
  constructor(document) {
    this.ownerDocument = document;
    this.tagName = 'BUTTON';
    this.type = '';
    this.className = '';
    this.dataset = Object.create(null);
    this.attributes = Object.create(null);
    this.textContent = '';
    this.title = '';
    this.disabled = false;
    this.insideAnchor = false;
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }
  closest(selector) {
    if (selector === '[data-dv-favorite]' && Object.prototype.hasOwnProperty.call(this.attributes, 'data-dv-favorite')) return this;
    if (selector === 'a' && this.insideAnchor) return { tagName: 'A' };
    return null;
  }
  click() {
    const event = {
      type: 'click', target: this, defaultPrevented: false, propagationStopped: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.propagationStopped = true; }
    };
    this.ownerDocument.dispatchEvent(event);
    return event;
  }
}

class FakeDocument {
  constructor() {
    this.listeners = Object.create(null);
    this.buttons = [];
    this.nodes = Object.create(null);
    this.body = { appendChild: (node) => { if (node.id) this.nodes[node.id] = node; return node; } };
    this.documentElement = this.body;
  }
  createElement(tag) {
    if (tag === 'button') {
      const button = new FakeButton(this);
      this.buttons.push(button);
      return button;
    }
    return { tagName: String(tag).toUpperCase(), id: '', className: '', attributes: Object.create(null), textContent: '', setAttribute(name, value) { this.attributes[name] = String(value); } };
  }
  getElementById(id) { return this.nodes[id] || null; }
  querySelectorAll(selector) {
    if (selector === '[data-dv-favorite]') return this.buttons.filter((button) => button.getAttribute('data-dv-favorite') !== null);
    return [];
  }
  addEventListener(type, listener) { (this.listeners[type] || (this.listeners[type] = [])).push(listener); }
  dispatchEvent(event) {
    (this.listeners[event.type] || []).slice().forEach((listener) => listener(event));
    return true;
  }
}

function createEnvironment(options = {}) {
  const document = new FakeDocument();
  const localValues = options.localValues || new Map();
  const windowListeners = Object.create(null);
  const context = {
    document,
    console,
    CustomEvent: function CustomEvent(type, init) { this.type = type; this.detail = init && init.detail; }
  };
  context.window = context;
  context.addEventListener = (type, listener) => { (windowListeners[type] || (windowListeners[type] = [])).push(listener); };
  context.dispatch = (type, event = {}) => { (windowListeners[type] || []).slice().forEach((listener) => listener(Object.assign({ type }, event))); };
  if (options.blockStorage) {
    Object.defineProperty(context, 'localStorage', { configurable: true, get() { throw new Error('localStorage blocked'); } });
  } else {
    context.localStorage = {
      getItem(key) { return localValues.has(key) ? localValues.get(key) : null; },
      setItem(key, value) { localValues.set(key, String(value)); },
      removeItem(key) { localValues.delete(key); }
    };
  }
  vm.createContext(context);
  for (const file of ['js/personalization-core.js', 'js/favorites.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
  }
  return { context, document, localValues };
}

function makeButton(app, regionId, placeId, name, className) {
  const button = app.context.DAO_VIET_FAVORITES.createButton({ regionId, placeId, name }, className);
  app.document.body.appendChild(button);
  return button;
}

function plainState(state) { return JSON.parse(JSON.stringify(state)); }

function verifyMigrationAndNoDuplicates() {
  const localValues = new Map();
  localValues.set(core.STORAGE_KEY, JSON.stringify({
    version: 1,
    selectedInterests: ['chup-anh', 'chup-anh', 'unknown'],
    region: 'dalat',
    favorites: ['dalat:ga', 'dalat:ga', 'vung-tau:bai-sau', 'invalid-place', 'ha-giang:unknown']
  }));
  const app = createEnvironment({ localValues });
  assert.equal(app.context.DAO_VIET_PERSONALIZATION_CORE.getSharedStorage(), app.context.DAO_VIET_PERSONALIZATION_CORE.getSharedStorage(), 'one page should use a single shared storage adapter');
  assert.deepEqual(plainState(app.context.DAO_VIET_FAVORITES.getState()), {
    version: 1, selectedInterests: ['chup-anh'], region: 'dalat', favorites: ['dalat:ga', 'vung-tau:bai-sau']
  }, 'existing version-one preferences and unique place keys should survive sanitation');
  const ga = makeButton(app, 'dalat', 'ga', 'Ga Đà Lạt', 'overview-favorite');
  assert.equal(ga.textContent, '♥ Đã lưu', 'older saved state should mark the button saved');
  assert.equal(ga.getAttribute('aria-pressed'), 'true');
  ga.click();
  assert.deepEqual(Array.from(app.context.DAO_VIET_FAVORITES.getState().favorites), ['vung-tau:bai-sau'], 'one click removes one unique favorite');
  ga.click();
  assert.deepEqual(Array.from(app.context.DAO_VIET_FAVORITES.getState().favorites), ['vung-tau:bai-sau', 'dalat:ga'], 're-saving must not create a duplicate');
  assert.deepEqual(Array.from(app.context.DAO_VIET_FAVORITES.getState().selectedInterests), ['chup-anh'], 'favorites operations must preserve existing preferences');
  assert.equal(ga.textContent, '♥ Đã lưu');
  console.log('PASS: existing local data is sanitized; interests are preserved; favorite IDs never duplicate.');
}

function verifyCrossPageAndStorageEvents() {
  const localValues = new Map();
  const overview = createEnvironment({ localValues });
  const overviewButton = makeButton(overview, 'dalat', 'ga', 'Ga Đà Lạt', 'vt-card-favorite');
  overviewButton.click();
  assert.deepEqual(Array.from(overview.context.DAO_VIET_FAVORITES.getState().favorites), ['dalat:ga']);

  const detail = createEnvironment({ localValues });
  const detailButton = makeButton(detail, 'dalat', 'ga', 'Ga Đà Lạt', 'dv-detail-favorite');
  assert.equal(detailButton.textContent, '♥ Đã lưu', "opening a detail route should read the overview's shared saved state");
  assert.equal(detailButton.getAttribute('aria-pressed'), 'true');
  detailButton.click();
  assert.deepEqual(Array.from(detail.context.DAO_VIET_FAVORITES.getState().favorites), []);
  overview.context.dispatch('storage', { key: core.STORAGE_KEY, newValue: localValues.get(core.STORAGE_KEY) });
  assert.equal(overviewButton.textContent, '♡ Yêu thích', 'open pages should refresh their controls on a storage event');
  assert.equal(overviewButton.getAttribute('aria-pressed'), 'false');
  assert.equal(detail.context.DAO_VIET_FAVORITES.getState().favorites.length, 0);
  detailButton.click();
  overview.context.dispatch('pageshow', { persisted: true });
  assert.equal(overviewButton.textContent, '♥ Đã lưu', 'a page restored from the back-forward cache should refresh from shared storage');
  assert.deepEqual(Array.from(overview.context.DAO_VIET_FAVORITES.getState().favorites), ['dalat:ga']);

  const invalid = overview.context.DAO_VIET_FAVORITES.toggle('unknown:bad-id');
  assert.equal(invalid, null, 'invalid region IDs must not be saved');
  const markedUp = overview.context.DAO_VIET_FAVORITES.buttonMarkup({ regionId: 'vung-tau', placeId: 'bai-sau', name: 'Bãi Sau <script>' }, 'test-control');
  assert.ok(markedUp.includes('data-favorite-region="vung-tau"'));
  assert.ok(markedUp.includes('Bãi Sau &lt;script&gt;'), 'server-generated control attributes must escape labels');
  console.log('PASS: overview/detail documents share one localStorage state and sync controls across storage events.');
}

function verifyBlockedStorageFallback() {
  const app = createEnvironment({ blockStorage: true });
  const button = makeButton(app, 'vung-tau', 'bai-sau', 'Bãi Sau', 'dv-detail-favorite');
  const result = button.click();
  assert.equal(result.defaultPrevented, true);
  assert.deepEqual(Array.from(app.context.DAO_VIET_FAVORITES.getState().favorites), ['vung-tau:bai-sau'], 'the blocked-storage fallback should retain the change for the current page session');
  assert.equal(button.textContent, '♥ Đã lưu');
  assert.equal(app.context.DAO_VIET_FAVORITES.isPersistent(), false);
  const status = app.document.getElementById('dv-favorite-status');
  assert.ok(status && /chặn lưu trữ/.test(status.textContent), 'users should be told the change is temporary');
  const reload = createEnvironment({ blockStorage: true });
  assert.deepEqual(Array.from(reload.context.DAO_VIET_FAVORITES.getState().favorites), [], 'a fresh page must not imply blocked state persisted');
  console.log('PASS: blocked localStorage degrades to in-page state and announces that it is temporary.');
}

function verifyAllSurfacesAndSeo() {
  const homepage = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(homepage, /<header class="bar" id="home-header">/);
  assert.match(homepage, /css\/brand\.css\?v=20261216-header1/);
  assert.match(homepage, /css\/favorites\.css\?v=20261216-header1/);
  assert.match(homepage, /js\/home-personalization\.js\?v=20261216-header1/);
  assert.match(homepage, /<nav class="bar-nav" id="main-navigation" aria-label="Điều hướng chính">[\s\S]*?<a href="#goi-y">Gợi ý<\/a>[\s\S]*?<a href="#vung-dat">Vùng đất<\/a>[\s\S]*?<a href="lap-ke-hoach\.html">Lên kế hoạch<\/a>[\s\S]*?<a href="#gioi-thieu">Giới thiệu<\/a>[\s\S]*?<\/nav>/);
  assert.match(homepage, /id="nav-favorites-link"[^>]*aria-label="Mở danh sách yêu thích"/);
  assert.match(homepage, /class="bar-favorites-heart" aria-hidden="true">♥<\/span>/);
  assert.match(homepage, /id="home-favorite-count" aria-live="polite">0<\/span>/);
  assert.match(homepage, /id="mobile-menu-toggle"[^>]*aria-controls="main-navigation"[^>]*aria-expanded="false"/);
  assert.match(homepage, /id="favorites-panel"/);
  assert.match(homepage, /src="js\/favorites\.js\?v=20261216-j3"/);

  const homeRegions = fs.readFileSync(path.join(ROOT, 'js/home-regions.js'), 'utf8');
  assert.match(homeRegions, /createButton\(\{\s*regionId: place\.regionId, placeId: place\.id, name: place\.name\s*\}, 'featured-favorite-button'\)/);
  assert.match(homeRegions, /card\.appendChild\(link\);[\s\S]*?card\.appendChild\(window\.DAO_VIET_FAVORITES\.createButton/);
  for (const page of ['dalat.html', 'vung-tau.html']) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    assert.match(html, /css\/favorites\.css\?v=20261216-j3/);
    assert.match(html, /js\/personalization-core\.js\?v=20261216-j3/);
    assert.match(html, /js\/favorites\.js\?v=20261216-j3/);
  }

  const overview = fs.readFileSync(path.join(ROOT, 'js/vung-tau-overview.js'), 'utf8');
  assert.match(overview, /buttonMarkup\(\{ regionId: dalat \? 'dalat' : 'vung-tau', placeId: place\.id, name: place\.name \}, 'vt-card-favorite'\)/);
  assert.match(overview, /<a class="vt-card-open"[\s\S]*?<\/a>\$\{favoriteMarkup\}<\/article>/, 'favorite controls must be siblings of detail links, never nested inside them');

  const dalatRuntime = fs.readFileSync(path.join(ROOT, 'js/diadanh.js'), 'utf8');
  const vtRuntime = fs.readFileSync(path.join(ROOT, 'js/vung-tau-detail.js'), 'utf8');
  assert.match(dalatRuntime, /buttonMarkup\(\{ regionId: 'dalat', placeId: entry\.id, name: entry\.name \}, 'dv-detail-favorite'\)/);
  assert.match(vtRuntime, /createButton\(\{ regionId: 'vung-tau', placeId: place\.id, name: place\.name \}, 'dv-detail-favorite'\)/);
  for (const template of ['diadanh.html', 'vung-tau-diem-den.html']) {
    const html = fs.readFileSync(path.join(ROOT, template), 'utf8');
    assert.match(html, /css\/favorites\.css\?v=20261216-j3/);
    assert.match(html, /js\/personalization-core\.js\?v=20261216-j3/);
    assert.match(html, /js\/favorites\.js\?v=20261216-j3/);
  }

  const generated = [];
  for (const region of REGION_IDS) {
    const dir = path.join(ROOT, 'dia-danh', region);
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.html'))) generated.push({ region, file, html: fs.readFileSync(path.join(dir, file), 'utf8') });
  }
  assert.equal(generated.length, 23, 'all approved static detail SEO URLs should be generated');
  for (const item of generated) {
    assert.match(item.html, new RegExp('data-favorite-region="' + item.region + '"'));
    assert.match(item.html, /data-favorite-place-id="[a-z0-9-]+"/);
    assert.match(item.html, /class="dv-favorite-button dv-detail-favorite"/);
    assert.match(item.html, /<button[^>]*class="dv-favorite-button dv-detail-favorite"[^>]*disabled>/,
      `${item.file} should not expose a dead favorite control before JavaScript initializes`);
    assert.match(item.html, /class="dv-detail-plan" href="lap-ke-hoach\.html\?add=[^"]+"/);
    assert.match(item.html, /css\/detail-final\.css\?v=20261218-detail1/);
    assert.match(item.html, /rel="canonical"/);
    assert.match(item.html, /property="og:title"/);
    assert.match(item.html, /js\/favorites\.js\?v=20261216-j3/);

    const footerMatch = item.html.match(/<footer[^>]*class="[^"]*dv-detail-footer[^"]*"[\s\S]*?<\/footer>/);
    assert.ok(footerMatch, `${item.region}/${item.file} should include the shared detail footer`);
    const footer = footerMatch[0];
    const dividerAt = footer.indexOf('class="dv-detail-footer-divider"');
    const contactAt = footer.indexOf('href="lienhe.html"');
    const brandAt = footer.indexOf('class="dv-footer-brand"');
    const sloganAt = footer.indexOf('class="dv-footer-slogan"');
    assert.ok(dividerAt >= 0 && contactAt > dividerAt && brandAt > contactAt && sloganAt > brandAt,
      `${item.region}/${item.file} should keep the divider before contact, brand, and slogan`);
    assert.match(item.html, /css\/experience\.css\?v=20261216-footer1/);
    if (item.region === 'vung-tau') {
      const sourcesAt = footer.indexOf('id="sources-section"');
      const imagesAt = footer.indexOf('id="image-attributions"');
      assert.ok(sourcesAt >= 0 && sourcesAt < imagesAt && imagesAt < dividerAt,
        `${item.file} should keep both independent disclosures above the divider in the requested order`);
      assert.match(item.html, /css\/vung-tau-detail\.css\?v=20261216-footer1/);
    } else {
      assert.ok(footer.indexOf('id="sources-section"') < 0 && footer.indexOf('Nguồn ảnh &amp; giấy phép') < 0,
        `${item.file} should use the shared Dalat runtime to insert source disclosures before the footer divider`);
      assert.match(item.html, /css\/diadanh\.css\?v=20261216-footer1/);
      assert.match(item.html, /js\/diadanh\.js\?v=20261218-detail1/);
    }
  }
  assert.match(dalatRuntime, /sourceBox\.className = 'dv-credits dv-footer-sources'/);
  assert.match(dalatRuntime, /siteFooter\.insertBefore\(sourceBox, footerDivider\)[\s\S]*?siteFooter\.insertBefore\(creditBox, footerDivider\)/,
    'Dalat should insert the two independent source disclosures together before the divider');

  const footerStyles = fs.readFileSync(path.join(ROOT, 'css/experience.css'), 'utf8');
  assert.match(footerStyles, /\.dv-detail-footer\{[^}]*padding:0 0 22px;[^}]*border-top:0;/,
    'the detail footer should not put a separator above the source disclosures');
  assert.match(footerStyles, /\.dv-detail-footer>details\{[^}]*margin:0 auto/,
    'closed source disclosures should not create extra vertical margins');
  assert.match(footerStyles, /\.dv-detail-footer>\.dv-detail-footer-divider\{[^}]*border-top:1px solid #34415f/,
    'the shared divider should appear after the source disclosures');

  const styles = fs.readFileSync(path.join(ROOT, 'css/favorites.css'), 'utf8');
  assert.match(styles, /@media \(max-width: 600px\)/, 'favorite controls should retain touch-friendly sizing on mobile');
  assert.match(styles, /\.dv-favorite-button\s*\{\s*min-height: 46px;/);
  assert.match(styles, /\.dv-favorite-button\s*\{\s*min-height: 48px; padding: 11px 15px;/, 'touch controls should keep a 48px minimum height on mobile');

  const homeStyles = fs.readFileSync(path.join(ROOT, 'css/brand.css'), 'utf8');
  assert.match(homeStyles, /@media \(max-width:900px\)[\s\S]*?\.bar-nav \{[^}]*display:none;[\s\S]*?\.bar\.is-menu-open \.bar-nav \{ display:flex; \}/, 'the responsive header menu should be collapsed by default and shown on activation');
  assert.match(homeStyles, /\.bar-favorites-link \{[^}]*min-height:44px;[^}]*white-space:nowrap;/, 'the heart and its count should stay together with a touch target');
  assert.match(homeStyles, /\.bar-favorites-link \{ min-width:50px; min-height:48px; gap:6px; padding:0 7px; \}/);
  assert.match(homeStyles, /\.bar-menu-toggle \{ display:inline-flex;[^}]*width:48px; min-width:48px; min-height:48px;/, 'hamburger must have a 48px touch area');
  assert.match(homeStyles, /\.bar-nav a \{ width:100%; min-height:48px;/, 'collapsed menu links should have touch-friendly rows');
  assert.match(homeStyles, /@media \(min-width:901px\)[\s\S]*?\.bar-nav \{ display:flex; \}[\s\S]*?\.bar-menu-toggle \{ display:none; \}/, 'desktop should retain the full navigation and hide the hamburger');
  console.log('PASS: featured, overview, dynamic details, all 23 SEO pages, footer disclosure order/divider, shared scripts, and responsive favorite styles are wired.');
}

verifyMigrationAndNoDuplicates();
verifyCrossPageAndStorageEvents();
verifyBlockedStorageFallback();
verifyAllSurfacesAndSeo();
