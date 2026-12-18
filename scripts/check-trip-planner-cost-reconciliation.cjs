'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { VUNG_TAU_DATA } = require('../data/vung-tau.js');
const stage3 = require('../prototype-trip-planner/stage3-utils.js');
const stage4 = require('../prototype-trip-planner/stage4-utils.js');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const planner = read('prototype-trip-planner/planner.js');
const html = read('prototype-trip-planner/index.html');
const rootHtml = read('lap-ke-hoach.html');
const css = read('prototype-trip-planner/planner.css');
const jekyll = read('_config.yml');

const ticket = VUNG_TAU_DATA.places.find((place) => place.id === 'bach-dinh')
  .practicalInfo.ticketPrices.find((price) => price.label === 'Vé vào cổng');
assert.equal(ticket.amount, 30000, 'Bạch Dinh source rate is 30,000 VND per person');
const bachdinhCost = stage3.calculateBudget({ entry: ticket.amount }, { entry: 'person' }, 2, null);
assert.equal(bachdinhCost.total, 60000, 'two people produce the 60,000 VND group estimate');
assert.equal(bachdinhCost.entries.find((entry) => entry.id === 'entry').groupTotal, 60000);

const datanla = stage4.estimateDatanlaOffer('entry-thac-1', 2, 0, 2);
assert.equal(datanla.total, 160000, 'two adults are priced with the selected Thác 1 offer');
const largerParty = stage4.estimateDatanlaOffer('entry-thac-1', 2, 0, 3);
assert.equal(largerParty.total, 160000, 'the known-price subtotal remains separate from the newly unpriced guest');
assert.equal(largerParty.unpricedGuestCount, 1, 'a third guest is not silently treated as free');
assert.equal(stage4.estimateDatanlaOffer('entry-thac-1', 2, 0, 1), null, 'priced guests cannot exceed the current party');

assert.match(planner, /costMeta: emptyCostMeta\(\)/, 'each trip records cost provenance separately from the amount');
assert.match(planner, /source: 'manual'/, 'manually edited amounts become user-owned');
assert.match(planner, /source: 'calculator'/, 'calculator-applied amounts retain calculator provenance');
assert.match(planner, /Pre-audit saves did not record provenance[\s\S]*source: 'legacy'/, 'ambiguous older amounts are preserved and explicitly marked as unknown-source');
assert.match(planner, /Dạo Việt giữ nguyên, không tự cập nhật hoặc xoá/, 'manual/legacy values are never auto-cleared');
assert.match(planner, /function currentCostSnapshot\(calculator\)/);
assert.match(planner, /function getCostReview\(item\)/);
assert.match(planner, /function currentDatanlaReview\(\)/);
assert.match(planner, /function currentDatanlaFormState\(\)/);
assert.match(planner, /function sanitizeDatanlaForm\(value, fallback\)/);
assert.match(planner, /clean\.datanlaForm = sanitizeDatanlaForm\(raw\.datanlaForm, datanlaFormFallback\)/,
  'separately saved Datanla calculator inputs survive sanitize/migration');
assert.match(planner, /nodes\.datanlaAdultCount\.value = datanlaForm\.adults === null \? '' : String\(datanlaForm\.adults\)/,
  'rendering a saved plan restores the current calculator form rather than overwriting it with the applied snapshot');
assert.match(planner, /form\.adults !== current\.datanlaEstimate\.adults/, 'editing the Datanla calculator form marks the applied estimate for review');
assert.match(planner, /captureDatanlaFormState\(\);[\s\S]*renderBudget\(\);[\s\S]*scheduleDraftSave\(\);/,
  'Datanla calculator-form edits save the pending mismatch to the local draft');
assert.match(planner, /số khách chuyến đi đổi từ /, 'Datanla staleness explains party-size changes');
assert.match(planner, /Vé trong hành trình đã đổi/, 'ticket staleness explains itinerary changes');
assert.match(planner, /Đầu vào nhiên liệu đã đổi/);
assert.match(planner, /Đầu vào lưu trú đã đổi/);
assert.match(planner, /Leave every saved amount untouched; exclude only unresolved calculator estimates/);
assert.match(planner, /if \(entry\.item\) includedCosts\[entry\.item\.id\] = null/);
assert.match(planner, /Tổng tạm thời · không gồm /, 'the public total is qualified while any review is pending');
assert.match(planner, /Cập nhật thành /);
assert.match(planner, /Đã giữ số cũ/);
assert.match(planner, /Cập nhật · để trống \(không có vé nguồn\)/, 'an empty verified-ticket set is left blank, never converted to zero');
assert.match(planner, /đã thanh toán\/đặt cọc/, 'destructive review actions warn about paid/deposited costs');
assert.match(planner, /options\.budget \|\| options\.itinerary/,
  'itinerary edits re-render the budget and immediately evaluate provenance snapshots');

for (const id of [
  'budget-total-label', 'datanla-review', 'datanla-review-reason', 'datanla-review-update',
  'datanla-review-keep', 'datanla-review-remove', 'apply-ticket-estimate', 'apply-fuel-estimate',
  'apply-stay-estimate', 'cost-entry', 'cost-fuel', 'cost-stay',
]) assert.match(html, new RegExp(`id="${id}"`), `prototype UI includes #${id}`);
assert.match(html, /Khoản bạn nhập sẽ hiện nhãn “Bạn nhập”[\s\S]*Cần rà soát/);
assert.match(html, /<p id="datanla-review-reason"><\/p>/);
assert.match(css, /\.cost-review-panel\.is-kept/);
assert.match(css, /\.cost-provenance, \.cost-review-panel \{ grid-column: 1 \/ -1;/,
  'review messages are beside and within the relevant cost row');
assert.ok(rootHtml.includes('planner.js?v=20261218-planner-ease1-lazymap1'), 'the public root route uses the current planner runtime cache key');
assert.ok(rootHtml.includes('id="datanla-review"'), 'generated public planner includes Datanla review controls');
assert.match(jekyll, /^\s*- prototype-trip-planner\/STAGE5-RELEASE-AUDIT\.md\s*$/m,
  'the internal release-audit report is explicitly excluded from Pages output');

console.log('PASS: 2-person Bạch Dinh = 60,000 VND group estimate; Datanla known subtotal/unpriced guest; provenance migration; stale-input reasons/actions; unresolved-cost exclusion and root-page/Jekyll coverage.');
