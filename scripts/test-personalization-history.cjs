/* Controller-level history regression tests using a small dependency-free DOM/history mock. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../js/personalization-core.js');
const ROOT = path.resolve(__dirname, '..');
const REGION_IDS = ['dalat', 'vung-tau'];
const DATA_FILES = ['data/dalat.js', 'data/vung-tau.js'];

function selectorMatches(node, selector) {
  if (selector === 'button') return node.tagName === 'BUTTON';
  if (selector === '[data-interest-id]') return node.dataset.interestId !== undefined;
  if (selector === '[data-place-key]') return node.dataset.placeKey !== undefined;
  if (selector === '[data-dv-favorite]') return Object.prototype.hasOwnProperty.call(node.attributes, 'data-dv-favorite');
  if (selector === '.personal-favorite-button') return node.className.split(/\s+/).includes('personal-favorite-button');
  if (selector === 'a') return node.tagName === 'A';
  const focusMatch = selector.match(/^\[data-personalization-focus="([a-z-]+)"\]$/);
  if (focusMatch) return node.dataset.personalizationFocus === focusMatch[1];
  return false;
}

class MiniNode {
  constructor(tagName, document, text) {
    this.tagName = tagName ? tagName.toUpperCase() : '#TEXT';
    this.ownerDocument = document;
    this.children = [];
    this.parentNode = null;
    this.listeners = Object.create(null);
    this.attributes = Object.create(null);
    this.dataset = Object.create(null);
    this.className = '';
    this.id = '';
    this.value = '';
    this.href = '';
    this.hidden = false;
    this.type = '';
    this.loading = '';
    this.decoding = '';
    this.width = 0;
    this.height = 0;
    this._text = text === undefined ? '' : String(text);
    if (document && document.allNodes) document.allNodes.push(this);
    this.classList = {
      toggle: (name, force) => {
        const classes = new Set(this.className.split(/\s+/).filter(Boolean));
        const shouldAdd = force === undefined ? !classes.has(name) : Boolean(force);
        if (shouldAdd) classes.add(name);
        else classes.delete(name);
        this.className = Array.from(classes).join(' ');
        return shouldAdd;
      },
      add: (name) => {
        const classes = new Set(this.className.split(/\s+/).filter(Boolean));
        classes.add(name);
        this.className = Array.from(classes).join(' ');
      },
      remove: (name) => {
        this.className = this.className.split(/\s+/).filter((item) => item && item !== name).join(' ');
      }
    };
  }

  appendChild(node) {
    if (node.parentNode) node.parentNode.children = node.parentNode.children.filter((child) => child !== node);
    node.parentNode = this;
    this.children.push(node);
    return node;
  }

  replaceChildren(...nodes) {
    this.children.forEach((child) => { child.parentNode = null; });
    this.children = [];
    nodes.forEach((node) => this.appendChild(node));
  }

  set textContent(value) {
    this.children.forEach((child) => { child.parentNode = null; });
    this.children = [];
    this._text = String(value);
  }

  get textContent() { return this._text + this.children.map((child) => child.textContent).join(''); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }
  addEventListener(type, listener) { (this.listeners[type] || (this.listeners[type] = [])).push(listener); }

  dispatch(type, extras) {
    const event = Object.assign({
      type,
      target: this,
      currentTarget: this,
      defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.propagationStopped = true; }
    }, extras || {});
    let current = this;
    while (current) {
      event.currentTarget = current;
      (current.listeners[type] || []).slice().forEach((listener) => listener(event));
      if (event.propagationStopped) break;
      if (current.parentNode) current = current.parentNode;
      else if (current.ownerDocument && current !== current.ownerDocument) current = current.ownerDocument;
      else current = null;
    }
    return event;
  }

  closest(selector) {
    let current = this;
    while (current) {
      if (selectorMatches(current, selector)) return current;
      current = current.parentNode;
    }
    return null;
  }

  contains(node) {
    let current = node;
    while (current) {
      if (current === this) return true;
      current = current.parentNode;
    }
    return false;
  }

  click() {
    this.ownerDocument.activeElement = this;
    return this.dispatch('click');
  }

  focus() { this.ownerDocument.activeElement = this; }

  querySelectorAll(selector) {
    const found = [];
    function visit(parent) {
      parent.children.forEach((child) => {
        if (selectorMatches(child, selector)) found.push(child);
        visit(child);
      });
    }
    visit(this);
    return found;
  }

  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}

const CONTROLLER_IDS = [
  'home-header', 'main-navigation', 'mobile-menu-toggle',
  'goi-y', 'personalization-form', 'interest-choices', 'region-filter',
  'personalization-save-status', 'personalization-form-message', 'personalization-results',
  'results-title', 'results-message', 'recommendation-grid', 'results-dirty-note',
  'favorites-panel', 'favorites-title', 'favorite-grid', 'favorite-count', 'home-favorite-count', 'nav-favorites-link',
  'clear-preferences', 'reset-filters', 'edit-preferences', 'view-favorites',
  'view-favorites-from-results', 'return-to-suggestions', 'personalization-submit'
];

class MiniDocument {
  constructor() {
    this.nodes = Object.create(null);
    this.listeners = Object.create(null);
    this.activeElement = null;
    this.allNodes = [];
    this.body = new MiniNode('body', this);
    this.documentElement = this.body;
    CONTROLLER_IDS.forEach((id) => {
      const tag = id === 'home-header' ? 'header'
        : id === 'main-navigation' ? 'nav'
          : id === 'nav-favorites-link' ? 'a'
            : id === 'personalization-form' ? 'form'
              : id === 'region-filter' ? 'select'
                : id.indexOf('title') !== -1 ? 'h3'
                  : id.indexOf('grid') !== -1 || id === 'interest-choices' ? 'div'
                    : id.indexOf('panel') !== -1 ? 'section'
                      : id === 'mobile-menu-toggle' || id.indexOf('button') !== -1 || id.indexOf('preferences') !== -1 || id === 'return-to-suggestions' || id === 'clear-preferences' || id === 'reset-filters' || id === 'personalization-submit' ? 'button'
                        : 'p';
      const node = new MiniNode(tag, this);
      node.id = id;
      this.nodes[id] = node;
      const headerChild = id === 'main-navigation' || id === 'nav-favorites-link' || id === 'mobile-menu-toggle';
      (headerChild ? this.nodes['home-header'] : this.body).appendChild(node);
    });
    this.nodes['nav-favorites-link'].href = 'https://daoviet.test/index.html#favorites-panel';
    this.nodes['mobile-menu-toggle'].setAttribute('aria-controls', 'main-navigation');
    this.nodes['mobile-menu-toggle'].setAttribute('aria-expanded', 'false');
    this.nodes['mobile-menu-toggle'].setAttribute('aria-label', 'Mở menu điều hướng');
    [['#goi-y', 'Gợi ý'], ['#vung-dat', 'Vùng đất'], ['#gioi-thieu', 'Giới thiệu']].forEach(([href, label]) => {
      const link = new MiniNode('a', this, label);
      link.href = href;
      this.nodes['main-navigation'].appendChild(link);
    });
  }

  getElementById(id) {
    if (this.nodes[id]) return this.nodes[id];
    return this.allNodes.find((node) => node.id === id && this.isConnected(node)) || null;
  }
  createElement(tag) { return new MiniNode(tag, this); }
  createTextNode(text) { return new MiniNode(null, this, text); }
  isConnected(node) {
    let current = node;
    while (current) {
      if (current === this.body) return true;
      current = current.parentNode;
    }
    return false;
  }
  querySelectorAll(selector) { return this.allNodes.filter((node) => this.isConnected(node) && selectorMatches(node, selector)); }
  addEventListener(type, listener) { (this.listeners[type] || (this.listeners[type] = [])).push(listener); }
  dispatchEvent(event) { (this.listeners[event.type] || []).slice().forEach((listener) => listener(event)); }
}

function clone(value) { return value === undefined ? undefined : JSON.parse(JSON.stringify(value)); }

class MockHistory {
  constructor(window, entries, index) {
    this.window = window;
    this.entries = entries ? clone(entries) : [{ state: null, url: window.location.href }];
    this.index = index === undefined ? 0 : index;
  }

  get state() { return clone(this.entries[this.index].state); }
  get length() { return this.entries.length; }

  replaceState(state, _title, url) {
    this.entries[this.index] = { state: clone(state), url: url || this.entries[this.index].url };
  }

  pushState(state, _title, url) {
    this.entries = this.entries.slice(0, this.index + 1);
    this.entries.push({ state: clone(state), url: url || this.entries[this.index].url });
    this.index += 1;
  }

  back() {
    if (this.index === 0) return;
    this.index -= 1;
    this.window.dispatch('popstate', { state: this.state });
  }

  forward() {
    if (this.index >= this.entries.length - 1) return;
    this.index += 1;
    this.window.dispatch('popstate', { state: this.state });
  }

  forkAt(index) { return new MockHistory(null, this.entries, index); }
}

class MiniWindow {
  constructor(document, localValues, history, hash) {
    this.document = document;
    this.location = { href: 'https://daoviet.test/index.html' + (hash || ''), hash: hash || '' };
    this.listeners = Object.create(null);
    this.localStorage = {
      getItem: (key) => localValues.has(key) ? localValues.get(key) : null,
      setItem: (key, value) => localValues.set(key, String(value)),
      removeItem: (key) => localValues.delete(key)
    };
    this.history = history || new MockHistory(this);
    this.history.window = this;
  }

  addEventListener(type, listener) { (this.listeners[type] || (this.listeners[type] = [])).push(listener); }
  dispatch(type, extras) {
    const event = Object.assign({ type, target: this }, extras || {});
    (this.listeners[type] || []).slice().forEach((listener) => listener(event));
  }
}

function createApp(options) {
  options = options || {};
  const document = new MiniDocument();
  const localValues = options.localValues || new Map();
  const history = options.history || null;
  const miniWindow = new MiniWindow(document, localValues, history, options.hash);
  const context = {
    document,
    location: miniWindow.location,
    history: miniWindow.history,
    localStorage: miniWindow.localStorage,
    addEventListener: miniWindow.addEventListener.bind(miniWindow),
    dispatch: miniWindow.dispatch.bind(miniWindow),
    console: { log() {}, warn() {}, error() {} },
    CustomEvent: function CustomEvent(type, config) { this.type = type; this.detail = config && config.detail; }
  };
  context.window = context; // Browser globalThis and window are the same object.
  context.history.window = context;
  vm.createContext(context);
  for (const file of DATA_FILES) vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
  for (const file of ['js/personalization-core.js', 'js/home-catalog.js', 'js/favorites.js', 'js/home-personalization.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
  }
  return { context, document, window: context, history: context.history, localValues, catalog: context.DAO_VIET_HOME_CATALOG };
}

function buttonByInterest(app, id) {
  return app.document.getElementById('interest-choices').querySelectorAll('[data-interest-id]')
    .find((button) => button.dataset.interestId === id);
}

function toggleInterest(app, id) {
  const button = buttonByInterest(app, id);
  assert.ok(button, `interest control ${id} should exist`);
  button.click();
}

function changeRegion(app, id) {
  const select = app.document.getElementById('region-filter');
  select.value = id;
  select.dispatch('change');
}

function submit(app) {
  const event = app.document.getElementById('personalization-form').dispatch('submit');
  assert.equal(event.defaultPrevented, true, 'submit should stay within the homepage');
}

async function settle() { await new Promise((resolve) => setImmediate(resolve)); }

function expectedKeys(app, interests, region) {
  return Array.from(core.rankPlaces(Array.from(app.catalog.getPlaces()), interests, region), (place) => place.key);
}

function resultKeys(app) {
  return app.document.getElementById('recommendation-grid').querySelectorAll('[data-place-key]')
    .map((card) => card.dataset.placeKey);
}

function historySnapshot(app) {
  return core.readHistoryEntry(app.history.state, Array.from(app.catalog.regionIds)).snapshot;
}

function selectR1(app) {
  toggleInterest(app, 'chup-anh');
  changeRegion(app, 'dalat');
}

async function scenarioBackTwiceRestoresPriorResult() {
  const app = createApp();
  const r1Keys = expectedKeys(app, ['chup-anh'], 'dalat');
  assert.ok(r1Keys.length > 0, 'R1 fixture should produce results');
  selectR1(app);
  submit(app);
  await settle();
  assert.deepEqual(resultKeys(app), r1Keys, 'R1 should render the first selected result');
  assert.deepEqual(historySnapshot(app), { version: 1, selectedInterests: ['chup-anh'], region: 'dalat' });

  app.document.getElementById('edit-preferences').click();
  toggleInterest(app, 'chup-anh');
  toggleInterest(app, 'am-thuc');
  changeRegion(app, 'vung-tau');
  submit(app);
  await settle();
  assert.deepEqual(historySnapshot(app), { version: 1, selectedInterests: ['am-thuc'], region: 'vung-tau' });
  assert.deepEqual(resultKeys(app), [], 'the Vũng Tàu + ẩm thực no-match case remains a valid empty result');

  app.history.back();
  await settle();
  assert.equal(app.document.getElementById('personalization-form').hidden, false, 'first Back should return to the edited form');
  app.history.back();
  await settle();
  assert.equal(app.document.getElementById('personalization-results').hidden, false, 'second Back should return to R1 results');
  assert.deepEqual(resultKeys(app), r1Keys, 'R1 history entry should recompute its own saved result snapshot');
  assert.equal(app.document.getElementById('region-filter').value, 'vung-tau', 'restoring a result must not overwrite current form region selection');
  assert.equal(buttonByInterest(app, 'am-thuc').getAttribute('aria-pressed'), 'true', 'restoring a result must not overwrite current form interests');
  assert.equal(buttonByInterest(app, 'chup-anh').getAttribute('aria-pressed'), 'false');
  assert.equal(app.document.getElementById('results-dirty-note').hidden, false, 'form edits should remain visibly distinct from restored results');
  assert.deepEqual(Object.keys(app.history.state).sort(), [core.HISTORY_SNAPSHOT_KEY, core.HISTORY_VIEW_KEY].sort());
  assert.equal(JSON.stringify(app.history.state).includes('favorite'), false, 'favorites must not be stored in history state');
  console.log('PASS: R1 → edit filters → R2 → Back twice restores R1 without overwriting the current form.');
}

async function scenarioReloadThenForwardRestoresResult() {
  const first = createApp();
  const r1Keys = expectedKeys(first, ['chup-anh'], 'dalat');
  selectR1(first);
  submit(first);
  await settle();
  first.history.back();
  await settle();
  assert.equal(first.document.getElementById('personalization-form').hidden, false, 'Back from R1 should return to the form');

  const reloaded = createApp({ history: first.history.forkAt(first.history.index), localValues: first.localValues });
  await settle();
  assert.equal(reloaded.document.getElementById('personalization-form').hidden, false, 'reload at the form entry should restore the form view');
  assert.equal(reloaded.document.getElementById('region-filter').value, 'dalat');
  assert.equal(buttonByInterest(reloaded, 'chup-anh').getAttribute('aria-pressed'), 'true');
  reloaded.history.forward();
  await settle();
  assert.equal(reloaded.document.getElementById('personalization-results').hidden, false, 'Forward should reopen the result entry');
  assert.deepEqual(resultKeys(reloaded), r1Keys, 'Forward after reload should use the result entry snapshot');
  assert.equal(reloaded.document.activeElement.id, 'results-title', 'Forward should focus the restored results heading');
  console.log('PASS: R1 → form → reload → Forward restores R1 results and focus.');
}

async function scenarioMobileHeaderMenuControls() {
  const app = createApp();
  const header = app.document.getElementById('home-header');
  const navigation = app.document.getElementById('main-navigation');
  const toggle = app.document.getElementById('mobile-menu-toggle');
  const favoriteLink = app.document.getElementById('nav-favorites-link');
  assert.equal(app.document.getElementById('home-favorite-count').textContent, '0', 'the header count should render even when no places are saved');
  assert.deepEqual(navigation.querySelectorAll('a').map((link) => link.textContent), ['Gợi ý', 'Vùng đất', 'Giới thiệu']);
  assert.equal(toggle.getAttribute('aria-controls'), 'main-navigation', 'the menu toggle should identify the navigation it controls');
  assert.equal(header.contains(favoriteLink), true);
  assert.equal(navigation.contains(favoriteLink), false, 'the always-visible heart control must stay outside the collapsed menu');

  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.ok(header.className.split(/\s+/).includes('is-menu-open'));
  assert.equal(toggle.getAttribute('aria-label'), 'Đóng menu điều hướng');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'the hamburger should close an already open menu');

  toggle.click();
  app.document.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'Escape should close the menu');
  assert.equal(app.document.activeElement, toggle, 'Escape should return focus to the menu control');

  toggle.click();
  navigation.querySelectorAll('a')[1].click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'choosing a menu destination should close the menu');
  toggle.click();
  app.document.body.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'an outside click should close the menu');
  console.log('PASS: header menu toggles, closes on Escape/outside/navigation, and keeps the heart outside the collapsible links.');
}

async function scenarioSharedHomepageFavoritesHub() {
  const app = createApp();
  assert.deepEqual(JSON.parse(JSON.stringify(app.window.DAO_VIET_FAVORITES.getState())), {
    version: 1, selectedInterests: [], region: 'all', favorites: []
  }, 'saving a place must not require a selected interest');
  const featuredFavorite = app.window.DAO_VIET_FAVORITES.createButton({ regionId: 'dalat', placeId: 'ga', name: 'Ga Đà Lạt' }, 'featured-favorite-button');
  app.document.body.appendChild(featuredFavorite);
  featuredFavorite.click();
  assert.deepEqual(Array.from(app.window.DAO_VIET_FAVORITES.getState().favorites), ['dalat:ga']);
  assert.deepEqual(Array.from(app.window.DAO_VIET_FAVORITES.getState().selectedInterests), []);
  assert.equal(app.document.getElementById('home-favorite-count').textContent, '1', 'homepage heart should show the live favorite count beside its icon');
  assert.equal(featuredFavorite.textContent, '♥ Đã lưu');
  assert.equal(featuredFavorite.getAttribute('aria-pressed'), 'true');

  const returnedHome = createApp({ localValues: app.localValues });
  assert.equal(returnedHome.document.getElementById('home-favorite-count').textContent, '1', 'returning to the homepage after navigation/reload should retain the count');
  returnedHome.document.getElementById('nav-favorites-link').click();
  await settle();
  assert.equal(returnedHome.document.getElementById('favorites-panel').hidden, false, 'homepage nav should open the favorites panel');
  assert.equal(returnedHome.document.getElementById('favorite-grid').querySelectorAll('[data-place-key]').length, 1);
  const savedCard = returnedHome.document.getElementById('favorite-grid').querySelector('[data-place-key]');
  const removeButton = savedCard.querySelector('[data-dv-favorite]');
  assert.equal(removeButton.textContent, '♥ Đã lưu');
  removeButton.click();
  assert.deepEqual(Array.from(returnedHome.window.DAO_VIET_FAVORITES.getState().favorites), []);
  assert.equal(returnedHome.document.getElementById('home-favorite-count').textContent, '0');
  assert.equal(returnedHome.document.activeElement.id, 'return-to-suggestions', 'removing the last favorite should leave focus at a useful control');
  console.log('PASS: save from a homepage card without preferences, nav count/hub, and remove from the saved list.');
}

async function scenarioDeepLinkedFavoritesReturnsToHome() {
  const history = new MockHistory(null, [
    { state: null, url: 'https://daoviet.test/dia-danh/dalat/ga.html' },
    { state: null, url: 'https://daoviet.test/index.html#favorites-panel' }
  ], 1);
  const app = createApp({ history, hash: '#favorites-panel' });
  await settle();
  assert.equal(app.document.getElementById('favorites-panel').hidden, false, 'a direct homepage favorites URL should open the favorites panel');
  app.document.getElementById('return-to-suggestions').click();
  await settle();
  assert.equal(app.document.getElementById('personalization-form').hidden, false, 'returning from a direct favorites link should show homepage suggestions');
  assert.equal(app.history.index, 2, 'the return action should not send the visitor back out to the detail page');
  console.log('PASS: direct index.html#favorites-panel links open the list and return within the homepage.');
}

async function scenarioDetailBackAndFavoritesReturn() {
  const app = createApp();
  const r1Keys = expectedKeys(app, ['chup-anh'], 'dalat');
  selectR1(app);
  submit(app);
  await settle();
  const firstCard = app.document.getElementById('recommendation-grid').querySelector('[data-place-key]');
  const detailLink = firstCard && firstCard.querySelector('[data-personalization-focus="image"]');
  assert.ok(detailLink, 'result cards should expose a detail link with a focus target');
  const placeKey = firstCard.dataset.placeKey;
  detailLink.click();
  const storedFocus = core.readHistoryEntry(app.history.state, Array.from(app.catalog.regionIds)).returnFocus;
  assert.deepEqual(storedFocus, { placeKey, target: 'image' }, 'detail navigation should save only a sanitized public place key and target');

  app.history.pushState({ screen: 'detail-page' }, '', 'https://daoviet.test/diadanh.html?id=' + placeKey.split(':')[1]);
  const resultsEntryIndex = app.history.index - 1;
  const returnedPage = createApp({ history: app.history.forkAt(resultsEntryIndex), localValues: app.localValues });
  await settle();
  assert.equal(returnedPage.document.getElementById('personalization-results').hidden, false, 'detail-page Back should restore the results view');
  assert.deepEqual(resultKeys(returnedPage), r1Keys, 'detail-page Back should recompute the same result list');
  assert.equal(returnedPage.document.activeElement.dataset.personalizationFocus, 'image', 'detail-page Back should return focus to the activated detail link');
  assert.equal(returnedPage.document.activeElement.parentNode.parentNode.dataset.placeKey, placeKey, 'focus should return to the same destination card');

  returnedPage.document.getElementById('view-favorites-from-results').click();
  await settle();
  assert.equal(returnedPage.document.getElementById('favorites-panel').hidden, false);
  returnedPage.document.getElementById('return-to-suggestions').click();
  await settle();
  assert.equal(returnedPage.document.getElementById('personalization-results').hidden, false, 'favorite-list return should return to results');
  assert.deepEqual(resultKeys(returnedPage), r1Keys, 'favorite-list return should preserve the result list');
  assert.equal(returnedPage.document.activeElement.id, 'view-favorites-from-results', 'favorite-list return should restore focus to its originating control');
  console.log('PASS: detail-page Back restores result links and focus; favorite-list return preserves result list and focus.');
}

(async () => {
  await scenarioBackTwiceRestoresPriorResult();
  await scenarioReloadThenForwardRestoresResult();
  await scenarioMobileHeaderMenuControls();
  await scenarioSharedHomepageFavoritesHub();
  await scenarioDeepLinkedFavoritesReturnsToHome();
  await scenarioDetailBackAndFavoritesReturn();
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
