'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const data = {window: {}};
vm.createContext(data);
vm.runInContext(fs.readFileSync('data/dalat.js', 'utf8'), data);
function render(search) {
  const els = {'tips': {}, 'tour-stop-total': {}, 'tour-image-credits': {}, 'tour-stop': {appendChild(){}, addEventListener(){}}};
  const hero = {};
  const root = {insertBefore(){}};
  const document = {
    querySelector(s){return s === 'main' ? root : hero},
    getElementById(id){return els[id]},
    createElement(){return {dataset: {}}}
  };
  const ctx = {window: data.window, document, location: {search}, URLSearchParams};
  vm.runInNewContext(fs.readFileSync('js/dalat-tour.js', 'utf8'), ctx);
  return els['tour-image-credits'].innerHTML;
}
for (const group of [null, ...data.window.GROUPS.map(g=>g.id)]) {
  const tourPlace = (p) => p && p.tour !== false;
  const selected = (group ? data.window.GROUPS.find(g=>g.id===group).landmarks.map(id=>data.window.DA_LAT_DETAILS.find(p=>p.id===id)) : data.window.DA_LAT_DETAILS).filter(tourPlace);
  const html = render(group ? '?group='+group : '');
  assert.equal((html.match(/<p>/g)||[]).length, selected.length * 2);
  for (const p of selected) for (const credit of [p.imageCredit,p.secondaryImageCredit]) {
    assert(html.includes(credit.sourceUrl.replace(/&/g,'&amp;')), p.id+' source');
    assert(html.includes(credit.licenseUrl.replace(/&/g,'&amp;')), p.id+' license');
  }
}
const page = fs.readFileSync('dalat-3d.html','utf8');
assert.match(page, /<noscript>[\s\S]*?\.loader\s*\{\s*display:\s*none/);
assert.match(page, /<noscript>[\s\S]*?href="dalat\.html"/);
console.log('PASS: 3D main and secondary photo credits for all stops and groups; no-JavaScript escape.');
