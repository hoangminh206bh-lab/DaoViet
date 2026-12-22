/* Static and blocked-data checks for the homepage's data-independent region links. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const regionsStart = html.indexOf('id="vung-dat"');
const regionsEnd = html.indexOf('<section class="personalization"', regionsStart);
assert.notEqual(regionsStart, -1, 'homepage should have a stable region anchor');
const regionChapters = html.slice(regionsStart, regionsEnd);
const staticLinks = [...regionChapters.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)].map(match => match[1]);
const pageLinks = [...new Set(staticLinks.filter(href => !href.startsWith('#')))].sort();
assert.deepEqual(pageLinks, ['dalat-3d.html', 'dalat.html', 'ha-giang-3d.html', 'ha-giang.html', 'lap-ke-hoach.html', 'phan-thiet-3d.html', 'phan-thiet.html', 'vung-tau.html', 'vung-tau.html#ban-do'],
  'the region stage keeps all four overviews, Đà Lạt/Hà Giang/Phan Thiết 3D routes, the Vũng Tàu photo map and one planner entry');
pageLinks.forEach(href => assert.ok(fs.existsSync(path.join(ROOT, href.split('#')[0])), 'existing target ' + href));
assert.match(regionChapters, /23 địa danh · 4 nhóm trải nghiệm/);
assert.match(regionChapters, /16 địa danh · 5 nhóm trải nghiệm/);
assert.match(regionChapters, /href="dalat\.html"[\s\S]*?23 địa danh|23 địa danh[\s\S]*?href="dalat\.html"/);
assert.match(regionChapters, /href="vung-tau\.html"[\s\S]*?16 địa danh|16 địa danh[\s\S]*?href="vung-tau\.html"/);
assert.match(regionChapters, /<a class="journey-cta journey-cta--ghost" href="dalat-3d\.html"[^>]*>Hành trình 3D<\/a>/,
  'Đà Lạt keeps its 3D ghost button');
assert.match(regionChapters, /<a class="journey-cta journey-cta--ghost" href="vung-tau\.html#ban-do"[^>]*>Bản đồ ảnh<\/a>/,
  'Vũng Tàu has the matching photo-map ghost button');
assert.match(regionChapters, /href="vung-tau\.html#ban-do"[^>]*aria-label="Mở bản đồ ảnh Vũng Tàu"/,
  'the photo-map button needs its own accessible name');
assert.doesNotMatch(html, /id="region-grid"|home-static-region-card/, 'do not duplicate the region picker');
assert.doesNotMatch(regionChapters, /<script\b/, 'chapters must not require JavaScript');
console.log('PASS: the region stage retains both overviews, Đà Lạt 3D, the planner entry and all counts.');

class TestNode {
  constructor(tagName, text) {
    this.tagName = tagName ? tagName.toUpperCase() : '#TEXT';
    this.children = [];
    this.parentNode = null;
    this.listeners = Object.create(null);
    this.attributes = Object.create(null);
    this.dataset = Object.create(null);
    this.className = '';
    this.text = text === undefined ? '' : String(text);
    this.type = '';
    this.src = '';
    this.async = false;
    this.removed = false;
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
    this.text = String(value);
  }
  get textContent() { return this.text + this.children.map((child) => child.textContent).join(''); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }
  addEventListener(type, listener) { (this.listeners[type] || (this.listeners[type] = [])).push(listener); }
  remove() { this.removed = true; if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((child) => child !== this); }
  click() { (this.listeners.click || []).forEach((listener) => listener({ type: 'click', target: this, preventDefault() {} })); }
}

function createEnvironment(blockedRegion) {
  const eventListeners = Object.create(null);
  const nodes = Object.create(null);
  const grid = new TestNode('div');
  const dalatCard = new TestNode('article');
  const vungTauCard = new TestNode('article');
  const expectedHrefs = ['dalat.html', 'dalat-3d.html', 'vung-tau.html'];
  expectedHrefs.slice(0, 2).forEach((href) => { const link = new TestNode('a', href); link.href = href; dalatCard.appendChild(link); });
  expectedHrefs.slice(2).forEach((href) => { const link = new TestNode('a', href); link.href = href; vungTauCard.appendChild(link); });
  const status = new TestNode('p', 'Chọn vùng đất để mở trang tổng quan hoặc trải nghiệm 3D.');
  nodes['region-grid'] = grid;
  nodes['region-fallback-status'] = status;
  nodes['vung-dat'] = new TestNode('section');
  nodes['region-upcoming'] = new TestNode('ul');
  nodes['image-attributions-list'] = new TestNode('div');
  nodes['hero-place-count'] = new TestNode('span');
  nodes['hero-region-count'] = new TestNode('span');
  nodes['featured-grid'] = new TestNode('div');
  const fallback = new TestNode('ul');
  nodes['featured-grid'].appendChild(fallback);
  grid.appendChild(dalatCard);
  grid.appendChild(vungTauCard);
  grid.appendChild(status);

  const document = {
    head: {
      appendChild(script) {
        const regionId = script.src.indexOf('data/dalat.js') === 0 ? 'dalat'
          : script.src.indexOf('data/ha-giang.js') === 0 ? 'ha-giang'
            : script.src.indexOf('data/phan-thiet.js') === 0 ? 'phan-thiet' : 'vung-tau';
        queueMicrotask(() => {
          if (regionId === blockedRegion) {
            script.onerror();
            return;
          }
          const dataFile = 'data/' + regionId + '.js';
          vm.runInContext(fs.readFileSync(path.join(ROOT, dataFile), 'utf8'), context, { filename: dataFile });
          script.onload();
        });
        return script;
      }
    },
    createElement(tagName) { return new TestNode(tagName); },
    createTextNode(text) { return new TestNode(null, text); },
    getElementById(id) { return nodes[id] || null; },
    addEventListener(type, listener) { (eventListeners[type] || (eventListeners[type] = [])).push(listener); },
    dispatchEvent(event) { (eventListeners[event.type] || []).forEach((listener) => listener(event)); }
  };
  const context = {
    document,
    console,
    CustomEvent: function CustomEvent(type, options) { this.type = type; this.detail = options && options.detail; }
  };
  context.window = context;
  vm.createContext(context);
  for (const file of ['js/home-catalog.js', 'js/home-regions.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
  }
  return { grid, status, blockedRegion, document, context, dalatCard, vungTauCard, expectedHrefs, featured: nodes['featured-grid'], fallback };
}

async function settle() {
  await new Promise((resolve) => setImmediate(resolve));
  await Promise.resolve();
  await new Promise((resolve) => setImmediate(resolve));
}

async function verifyFailure(blockedRegion) {
  const env = createEnvironment(blockedRegion);
  await settle();
  assert.equal(env.grid.children.length, 3, `${blockedRegion} failure must not replace the two static region cards`);
  const actualHrefs = env.grid.children.slice(0, 2).flatMap((card) => card.children.map((link) => link.href));
  assert.deepEqual(actualHrefs.sort(), env.expectedHrefs.slice().sort(), `${blockedRegion} failure must keep the available overview and tour links`);
  assert.match(env.status.textContent, /Chưa tải được dữ liệu/);
  assert.match(env.status.textContent, /vẫn dùng được/);
  assert.equal(env.featured.children[0], env.fallback, 'failed data preserves static featured links');
  assert.ok(env.status.children.some((child) => child.tagName === 'BUTTON' && child.textContent === 'Thử tải lại'));
  console.log(`PASS: blocking data/${blockedRegion === 'dalat' ? 'dalat.js' : 'vung-tau.js'} keeps all static links and shows a retry status.`);
}

async function verifySuccessfulRenderReplacesFallback() {
  const env = createEnvironment(null);
  await settle();
  assert.equal(env.context.DAO_VIET_HOME_CATALOG.isReady(), true, 'both successful data loads should make the catalog ready');
  assert.deepEqual(env.grid.children.slice(0, 2), [env.dalatCard, env.vungTauCard], 'ready data must not change chapter DOM');
  assert.equal(env.featured.children.length, 4, 'ready data shows all four featured places');
  assert.ok(env.featured.children.every(card => card.className === 'featured-card dv-featured-card'));
  assert.equal(env.status.textContent, '');
  console.log('PASS: successful data enhances featured links only, leaving region chapters intact.');
}

(async () => {
  await verifyFailure('dalat');
  await verifyFailure('vung-tau');
  await verifySuccessfulRenderReplacesFallback();
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
