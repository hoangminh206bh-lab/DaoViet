'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const homepage = read('index.html');
const homeCatalog = read('js/home-catalog.js');
const homeRegions = read('js/home-regions.js');
const overviewHtml = read('vung-tau.html');
const overviewScript = read('js/vung-tau-overview.js');
const detailScript = read('js/vung-tau-detail.js');
const tour = read('vung-tau-3d.html');
const generator = read('scripts/build-destinations.cjs');
const sitemap = read('sitemap.xml');
const dalatPage = read('dalat.html');
const fallbackTest = read('scripts/test-home-region-fallback.cjs');

const vungTauRegionStart = homeCatalog.indexOf("id: 'vung-tau'");
assert.notEqual(vungTauRegionStart, -1, 'homepage catalog should keep the Vũng Tàu overview');
const vungTauRegionEnd = homeCatalog.indexOf('\n    }\n  ];', vungTauRegionStart);
assert.notEqual(vungTauRegionEnd, -1, 'Vũng Tàu catalog entry should be closed');
const vungTauRegion = homeCatalog.slice(vungTauRegionStart, vungTauRegionEnd);
assert.match(vungTauRegion, /pageUrl: 'vung-tau\.html'/);
assert.doesNotMatch(vungTauRegion, /threeDUrl/, 'Vũng Tàu should not expose the legacy tour from the homepage card');
assert.match(homeRegions, /if \(region\.threeDUrl\)/, 'dynamic homepage should render tour CTAs only where configured');
assert.match(homeCatalog, /threeDUrl: 'dalat-3d\.html'/, 'the Đà Lạt tour remains available');
assert.doesNotMatch(homepage, /vung-tau-3d\.html/, 'static homepage fallback should not advertise the Vũng Tàu tour');
assert.match(homepage, /dalat-3d\.html/, 'static homepage fallback keeps the Đà Lạt tour');

assert.doesNotMatch(overviewHtml, /vung-tau-3d\.html|id="group-tour"/, 'Vũng Tàu overview should not advertise the legacy tour');
assert.doesNotMatch(overviewScript, /vung-tau-3d\.html/, 'overview renderer should not generate a Vũng Tàu tour CTA');
assert.match(overviewScript, /if \(groupTour\)/, 'shared overview renderer should tolerate the absent Vũng Tàu CTA');
assert.doesNotMatch(detailScript, /Xem địa danh này trong 3D/, 'Vũng Tàu detail pages should not offer a main-flow tour CTA');
assert.match(detailScript, /fromTour \? `vung-tau-3d\.html#/, 'existing tour deep links should retain a valid return path');
assert.ok(fs.existsSync(path.join(root, 'vung-tau-3d.html')), 'the legacy tour route remains available for direct links');
assert.match(tour, /&from=tour/, 'tour-to-detail navigation should keep the return context');

assert.doesNotMatch(generator, /'vung-tau-3d\.html'/, 'generated sitemap should omit the Vũng Tàu tour from discovery');
assert.doesNotMatch(sitemap, /vung-tau-3d\.html/, 'published sitemap should omit the Vũng Tàu tour');
assert.match(generator, /'dalat-3d\.html'/, 'generated sitemap should retain the Đà Lạt tour');
assert.match(sitemap, /dalat-3d\.html/, 'published sitemap should retain the Đà Lạt tour');
assert.match(dalatPage, /dalat-3d\.html/, 'Đà Lạt page navigation remains unchanged');
assert.match(fallbackTest, /'dalat\.html', 'dalat-3d\.html', 'vung-tau\.html'/, 'homepage fallback test should expect three routes, not four');
assert.doesNotMatch(fallbackTest, /vung-tau-3d\.html/, 'fallback tests should not retain the removed Vũng Tàu tour CTA');

console.log('PASS: Vũng Tàu 3D is out of the main discovery flow; direct tour and return links remain valid; Đà Lạt and planner routes remain available.');
