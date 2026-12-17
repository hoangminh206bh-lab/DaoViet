/* Static and blocked-data checks for the homepage's data-independent region links. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const regionsStart = html.indexOf('<section class="regions"');
const regionsEnd = html.indexOf('</section>', regionsStart);
assert.notEqual(regionsStart, -1, 'homepage should include the regions section');
const regionsSection = html.slice(regionsStart, regionsEnd);
const gridMatch = regionsSection.match(/<div class="region-grid" id="region-grid"[\s\S]*?<\/div>\s*<ul class="region-upcoming-list"/);
assert.ok(gridMatch, 'static region links should be inside #region-grid');
const staticGrid = gridMatch[0];
const staticLinks = Array.from(staticGrid.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([^<]*)<\/a>/g), (match) => ({ href: match[1], label: match[2].trim() }));
assert.deepEqual(staticLinks.map((link) => link.href).sort(), [
  'dalat-3d.html', 'dalat.html', 'vung-tau.html'
].sort(), 'no-JavaScript markup should keep both overview links and the Đà Lạt 3D route');
staticLinks.forEach((link) => assert.ok(fs.existsSync(path.join(ROOT, link.href)), `static link target ${link.href} should exist`));
assert.equal((staticGrid.match(/class="region-card home-static-region-card"/g) || []).length, 2);
assert.ok(!/<script[^>]*>/.test(staticGrid), 'region links must be present in HTML, not injected by JavaScript');
console.log('PASS: JavaScript-disabled homepage markup retains both overviews and the Đà Lạt 3D route.');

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
  grid.appendChild(dalatCard);
  grid.appendChild(vungTauCard);
  grid.appendChild(status);

  const document = {
    head: {
      appendChild(script) {
        const regionId = script.src.indexOf('data/dalat.js') === 0 ? 'dalat' : 'vung-tau';
        queueMicrotask(() => {
          if (regionId === blockedRegion) {
            script.onerror();
            return;
          }
          const dataFile = regionId === 'dalat' ? 'data/dalat.js' : 'data/vung-tau.js';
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
  return { grid, status, blockedRegion, document, context, dalatCard, vungTauCard, expectedHrefs };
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
  assert.ok(env.status.children.some((child) => child.tagName === 'BUTTON' && child.textContent === 'Thử tải lại'));
  console.log(`PASS: blocking data/${blockedRegion === 'dalat' ? 'dalat.js' : 'vung-tau.js'} keeps all static links and shows a retry status.`);
}

async function verifySuccessfulRenderReplacesFallback() {
  const env = createEnvironment(null);
  await settle();
  assert.equal(env.context.DAO_VIET_HOME_CATALOG.isReady(), true, 'both successful data loads should make the catalog ready');
  assert.equal(env.grid.children.length, 2, 'successful render should replace both static cards and status');
  assert.ok(env.grid.children.every((card) => card.className === 'region-card'), 'successful render should use data-backed region cards');
  const dynamicHrefs = [];
  function collectLinks(node) {
    if (node.tagName === 'A' && node.href) dynamicHrefs.push(node.href);
    node.children.forEach(collectLinks);
  }
  env.grid.children.forEach(collectLinks);
  assert.ok(env.expectedHrefs.every((href) => dynamicHrefs.includes(href)), 'successful data render should retain both overviews and the remaining Đà Lạt 3D route');
  console.log('PASS: only a successful catalog render replaces the static fallback.');
}

(async () => {
  await verifyFailure('dalat');
  await verifyFailure('vung-tau');
  await verifySuccessfulRenderReplacesFallback();
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
