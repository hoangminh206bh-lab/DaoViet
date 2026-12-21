'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { VUNG_TAU_DATA } = require('../data/vung-tau.js');
const coordinateUtils = require('../prototype-trip-planner/coordinate-utils.js');
const stage3 = require('../prototype-trip-planner/stage3-utils.js');
const stage4 = require('../prototype-trip-planner/stage4-utils.js');

const root = path.join(__dirname, '..');
const dalatSandbox = {};
dalatSandbox.window = dalatSandbox;
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/dalat.js'), 'utf8'), dalatSandbox, { filename: 'data/dalat.js' });
const places = dalatSandbox.DA_LAT_DETAILS.map((place) => ({
  key: `dalat:${place.id}`,
  id: place.id,
  name: place.name,
  regionId: 'dalat',
  regionName: 'Đà Lạt',
  interests: place.interests,
  ...coordinateUtils.readPlaceCoordinates(place, dalatSandbox.DA_LAT_COORDINATE_SOURCES),
})).concat(VUNG_TAU_DATA.places.map((place) => ({
  key: `vung-tau:${place.id}`,
  id: place.id,
  name: place.name,
  regionId: 'vung-tau',
  regionName: 'Vũng Tàu',
  interests: place.interests,
  ...coordinateUtils.readPlaceCoordinates(place, VUNG_TAU_DATA.sources),
})));
const byKey = new Map(places.map((place) => [place.key, place]));
const distance = (left, right) => coordinateUtils.haversineKm(left, right);
const guidance = stage3.VISIT_GUIDANCE;

assert.equal(places.length, 38, 'Stage 4 uses the existing 38-place catalog');
assert.equal(new Set(places.map((place) => place.key)).size, places.length, 'catalog keys are unique');
assert.equal(Object.keys(stage4.PACE_PROFILES).join(','), 'light,balanced,full');

// The Dalattourist references distinguish entry, standalone ride services and the Thác 3 bundle.
const reference = stage4.DATANLA_PRICE_REFERENCE;
assert.equal(reference.checkedOn, '2026-12-16');
assert.match(reference.validityNote, /không nêu ngày hiệu lực/);
assert.equal(reference.offers.length, 4);
const entry = stage4.estimateDatanlaOffer('entry-thac-1', 2, 0, 2);
assert.equal(entry.total, 160000);
assert.equal(entry.entryTotal, 160000);
assert.equal(entry.serviceTotal, 0);
const oneWay = stage4.estimateDatanlaOffer('coaster-1-one-way', 1, 1, 2);
assert.equal(oneWay.entryTotal, 130000, 'Thác 1 admission is a separate cost for coaster riders');
assert.equal(oneWay.serviceTotal, 190000, 'one-way coaster price is added separately without repeating admission');
assert.equal(oneWay.total, 320000);
const roundTrip = stage4.estimateDatanlaOffer('coaster-1-round-trip', 1, 1, 2);
assert.equal(roundTrip.total, 350000, 'round-trip coaster price and admission are each counted once');
const bundle = stage4.estimateDatanlaOffer('coaster-3-round-trip', 1, 1, 2);
assert.equal(bundle.total, 400000);
assert.equal(bundle.bundleTotal, 400000);
assert.equal(bundle.entryTotal, null, 'the Thác 3 bundle never adds a second admission component');
assert.equal(bundle.serviceTotal, null);
const partialParty = stage4.estimateDatanlaOffer('entry-thac-1', 1, 0, 2);
assert.equal(partialParty.unpricedGuestCount, 1, 'unclassified guests stay unpriced rather than being treated as free');
assert.equal(stage4.estimateDatanlaOffer('entry-thac-1', 2, 1, 2), null, 'adult/child inputs cannot exceed the trip party size');

const baseOptions = {
  destinationId: 'dalat',
  days: 3,
  pace: 'balanced',
  interests: ['thien-nhien'],
  favorites: [],
  mustVisit: [],
  skip: [],
  guidanceByKey: guidance,
  distanceFn: distance,
  fixedDays: [{ stops: [] }, { stops: [] }, { stops: [] }],
};
const firstDraft = stage4.recommendItinerary(places, baseOptions);
const repeatDraft = stage4.recommendItinerary(places, baseOptions);
assert.deepEqual(firstDraft.days.map((day) => day.stops.map((stop) => stop.key)), repeatDraft.days.map((day) => day.stops.map((stop) => stop.key)), 'same inputs give deterministic itinerary suggestions');
assert.ok(firstDraft.days.every((day) => day.stops.length <= stage4.PACE_PROFILES.balanced.maxStops), 'optional days stay within the balanced stop cap');
assert.ok(firstDraft.days.flatMap((day) => day.stops).every((stop) => byKey.has(stop.key)), 'every recommendation belongs to the real catalog');
assert.ok(firstDraft.days.flatMap((day) => day.stops).every((stop) => !baseOptions.skip.includes(stop.key)), 'skipped attractions are excluded');
assert.ok(firstDraft.days.every((day) => day.stops.every((stop) => byKey.get(stop.key).regionId === 'dalat')), 'destination filtering is respected');
assert.ok(firstDraft.days.flatMap((day) => day.stops).every((stop) => stop.source === 'suggested'), 'new stops are marked as suggestions');

const mustKeys = ['dalat:datanla', 'dalat:langbiang', 'dalat:truclam', 'dalat:xuanhuong'];
const mustDraft = stage4.recommendItinerary(places, {
  ...baseOptions,
  days: 1,
  pace: 'light',
  mustVisit: mustKeys,
  skip: ['dalat:caudat'],
  fixedDays: [{ stops: [] }],
});
const mustStops = mustDraft.days[0].stops.map((stop) => stop.key);
for (const key of mustKeys) assert.ok(mustStops.includes(key), `${key} is never silently dropped when marked must-visit`);
assert.ok(mustDraft.days[0].warnings.some((warning) => warning.code === 'stop-limit' || warning.code === 'pace-over-target'), 'required visits over the selected pace produce a warning');
assert.ok(!mustDraft.days[0].warnings.some((warning) => /road distance|driving time|tối ưu đường/i.test(warning.message)), 'warnings do not claim road routing or drive times');

const fixedDraft = stage4.recommendItinerary(places, {
  ...baseOptions,
  fixedDays: [{ stops: [
    { key: 'dalat:truclam', note: 'Giữ lịch hẹn', source: 'manual' },
    { key: 'dalat:datanla', note: 'Đã chọn', source: 'suggested', locked: true },
  ] }, { stops: [] }, { stops: [] }],
});
const firstDayStops = fixedDraft.days[0].stops;
assert.deepEqual(firstDayStops.slice(0, 2).map((stop) => stop.key), ['dalat:truclam', 'dalat:datanla'], 'manual and locked stops retain their order and day');
assert.equal(firstDayStops[0].note, 'Giữ lịch hẹn');
assert.equal(firstDayStops[0].source, 'manual');
assert.equal(firstDayStops[1].locked, true);

const mixedRegions = stage4.recommendItinerary(places, {
  destinationId: 'both', days: 2, pace: 'light', interests: [], favorites: [], mustVisit: [], skip: [],
  guidanceByKey: guidance, distanceFn: distance, fixedDays: [{ stops: [] }, { stops: [] }],
});
assert.ok(mixedRegions.days.every((day) => new Set(day.stops.map((stop) => byKey.get(stop.key).regionId)).size <= 1), 'nearby grouping does not mix distant destination regions in one generated day');

const scored = [
  { key: 'test:plain', regionId: 'dalat', interests: [] },
  { key: 'test:favorite', regionId: 'dalat', interests: [] },
];
const favoriteRanks = stage4.rankAlternatives(scored, { currentKey: 'test:current', regionId: 'dalat', favorites: ['test:favorite'] });
assert.equal(favoriteRanks[0].place.key, 'test:favorite', 'saved favorites raise same-region alternatives');
const expensiveScoreWithoutBudget = stage4.relevanceScore(scored[0], { knownCostPerPersonByKey: { 'test:plain': 100000 } });
const expensiveScoreWithBudget = stage4.relevanceScore(scored[0], { knownCostPerPersonByKey: { 'test:plain': 100000 }, budgetPerPerson: 50000 });
assert.ok(expensiveScoreWithoutBudget > expensiveScoreWithBudget, 'budget influences only comparisons against known eligible costs');
assert.equal(stage4.relevanceScore(scored[0], { knownCostPerPersonByKey: { 'test:plain': 100000 }, budgetPerPerson: null }), 0, 'unknown budget never becomes a zero budget');

const alt = stage4.rankAlternatives(places, {
  currentKey: 'dalat:datanla', regionId: 'dalat', scheduledKeys: ['dalat:datanla', 'dalat:langbiang'],
  skip: ['dalat:xuanhuong'], interests: ['thien-nhien'], favorites: [], guidanceByKey: guidance,
  distanceFn: distance,
});
assert.ok(alt.length > 0);
assert.ok(alt.every((item) => item.place.regionId === 'dalat'));
assert.ok(alt.every((item) => !['dalat:datanla', 'dalat:langbiang', 'dalat:xuanhuong'].includes(item.place.key)));

const html = fs.readFileSync(path.join(root, 'prototype-trip-planner/index.html'), 'utf8');
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Stage 4 preserves unique HTML IDs');
for (const id of [
  'generate-itinerary', 'manual-plan-mode', 'regenerate-day', 'plan-mode-note', 'plan-budget-note',
  'preferences-details', 'budget-details', 'datanla-offer', 'datanla-adult-count', 'datanla-child-count',
  'datanla-no-duplicate-check', 'apply-datanla-estimate', 'remove-datanla-estimate',
  'replace-stop-dialog', 'replace-stop-select', 'replace-stop-confirm',
]) assert.ok(ids.includes(id), `Stage 4 control #${id} exists`);
assert.ok(html.includes('https://dalattourist.com.vn/dat-ve/buoc1'));
assert.ok(html.includes('https://dalattourist.com.vn/diem-den/khu-du-lich-datanla'));
assert.ok(html.indexOf('stage3-utils.js') < html.indexOf('stage4-utils.js') && html.indexOf('stage4-utils.js') < html.indexOf('planner.js'), 'Stage 4 utility loads before planner.js');
assert.match(html, /không tính lại các khoản Datanla/);
assert.match(html, /đã gồm vé tham quan/);

const planner = fs.readFileSync(path.join(root, 'prototype-trip-planner/planner.js'), 'utf8');
assert.match(planner, /function runItinerarySuggestion/);
assert.match(planner, /function openReplaceStop/);
assert.match(planner, /function confirmReplaceStop/);
assert.match(planner, /stop\.source !== 'suggested' \|\| stop\.locked/);
assert.match(planner, /haversineKm/);

console.log('PASS: Stage 4 deterministic catalog suggestions, interests/favorites/must-visits/skips, pace and region limits, fixed/locked stops, alternatives, soft known-cost comparison, explicit Dalattourist admission/service/bundle arithmetic, and integrated UI controls.');
