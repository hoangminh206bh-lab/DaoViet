'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { VUNG_TAU_DATA } = require('../data/vung-tau.js');
const coordinateUtils = require('../prototype-trip-planner/coordinate-utils.js');
const stage3 = require('../prototype-trip-planner/stage3-utils.js');

const root = path.join(__dirname, '..');
const dalatSandbox = {};
dalatSandbox.window = dalatSandbox;
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/dalat.js'), 'utf8'), dalatSandbox, { filename: 'data/dalat.js' });
const dalat = dalatSandbox.DA_LAT_DETAILS;
const dalatSources = dalatSandbox.DA_LAT_COORDINATE_SOURCES || [];
const allPlaces = dalat.map((place) => ({
  key: `dalat:${place.id}`,
  id: place.id,
  name: place.name,
  regionId: 'dalat',
  regionName: 'Đà Lạt',
  ...coordinateUtils.readPlaceCoordinates(place, dalatSources),
})).concat(VUNG_TAU_DATA.places.map((place) => ({
  key: `vung-tau:${place.id}`,
  id: place.id,
  name: place.name,
  regionId: 'vung-tau',
  regionName: 'Vũng Tàu',
  ...coordinateUtils.readPlaceCoordinates(place, VUNG_TAU_DATA.sources),
})));
const placeByKey = new Map(allPlaces.map((place) => [place.key, place]));
const fixture = JSON.parse(fs.readFileSync(path.join(root, 'prototype-trip-planner/fixtures/stage3-itineraries.json'), 'utf8'));

assert.equal(allPlaces.length, 30, 'all 19 Da Lat and 11 Vung Tau catalog places remain available');
assert.equal(allPlaces.filter((place) => place.referenceCoordinates?.status === 'source-backed').length, 29, 'the Stage 3 work retains all 29 source-backed reference pins (the Da Lat cable-car entry has no verified coordinates in the official package)');
assert.equal(allPlaces.filter((place) => place.accessPoint).length, 0, 'no reference location is promoted to an access point');
assert.equal(
  JSON.stringify(Object.keys(stage3.VISIT_GUIDANCE).sort()),
  JSON.stringify(allPlaces.map((place) => place.key).sort()),
  'every catalog attraction has a clearly labeled Stage 3 duration/time estimate'
);
assert.equal(placeByKey.get('dalat:caudat').referenceCoordinates.pointType, 'attraction', 'Cau Dat uses the requested attraction point type');
assert.equal(placeByKey.get('dalat:langbiang').referenceCoordinates.pointType, 'attraction', 'Lang Biang uses the requested attraction point type');

const planner = fs.readFileSync(path.join(root, 'prototype-trip-planner/planner.js'), 'utf8');
const policyBlock = planner.match(/var VERIFIED_TICKET_POLICY = \{([\s\S]*?)\n  \};/);
assert.ok(policyBlock, 'the verified ticket policy is present');
const policyKeys = Array.from(policyBlock[1].matchAll(/'([^']+)'\s*:/g), (match) => match[1]);
assert.deepEqual(policyKeys, ['bach-dinh:nq_29_2026_hdnd'], 'only the reconciled Bạch Dinh ticket can enter the sourced-ticket flow');
assert.match(policyBlock[1], /amount:\s*30000/);
assert.match(policyBlock[1], /effectiveFrom:\s*'2026-10-01'/);
assert.equal(stage3.COST_ITEMS.map((item) => item.id).join(','), 'transport,fuel,roadFees,stay,entry,services,food,contingency,other');

// Arithmetic fixtures are deliberately synthetic; these values are not quotes or destination prices.
assert.equal(stage3.estimateRoomCost(2, 2, 500000), 2000000, 'room cost = room count × nights × user-entered nightly rate');
assert.equal(stage3.estimateRoomCost(2, 2, null), null, 'unknown room price stays unknown');
assert.equal(stage3.estimateRoomCost(2, 0, 500000), 0, 'an explicit zero-night plan has a calculable zero lodging cost');
assert.equal(stage3.estimateRoomCost(0, 2, 500000), null, 'invalid room count is not coerced');
const fuel = stage3.estimateFuel(120, 7.5, 26000);
assert.equal(fuel.total, 234000, 'fuel uses only entered road distance, consumption and price');
assert.equal(fuel.litres, 9);
assert.equal(stage3.estimateFuel(null, 7.5, 26000), null, 'fuel cannot be calculated without road distance');

const sampleCosts = {
  transport: 120000,
  fuel: 90000,
  roadFees: 20000,
  stay: 240000,
  entry: 30000,
  services: 50000,
  food: 100000,
  contingency: 25000,
  other: null,
};
const sampleBases = {
  transport: 'shared', fuel: 'shared', roadFees: 'shared', stay: 'shared',
  entry: 'person', services: 'person', food: 'person', contingency: 'shared', other: 'shared',
};
const budget = stage3.calculateBudget(sampleCosts, sampleBases, 2, 800000);
assert.equal(budget.total, 855000, 'group-shared and per-person entries are normalized to a group total');
assert.equal(budget.perPerson, 427500);
assert.equal(budget.remainingOnKnownCosts, -55000);
assert.equal(budget.complete, false, 'an unknown category prevents an all-in budget claim');
assert.deepEqual(budget.missing.map((entry) => entry.id), ['other']);
assert.equal(budget.entries.find((entry) => entry.id === 'food').groupTotal, 200000);
assert.equal(budget.entries.find((entry) => entry.id === 'transport').groupTotal, 120000);
const emptyBudget = stage3.calculateBudget({}, {}, 2, 1000000);
assert.equal(emptyBudget.total, null, 'no entered expense is not interpreted as a zero-cost trip');
assert.equal(emptyBudget.missing.length, stage3.COST_ITEMS.length);

const distance = (left, right) => coordinateUtils.haversineKm(left, right);
for (const journey of fixture.journeys) {
  const expectedDays = journey.id === 'dalat-3d-2n' ? 3 : 2;
  assert.equal(journey.days.length, expectedDays, `${journey.title} has the requested number of days`);
  assert.equal(journey.nights, expectedDays - 1, `${journey.title} has the requested number of nights`);
  for (const day of journey.days) {
    const dayPlaces = day.map((key) => {
      assert.ok(placeByKey.has(key), `${key} resolves to a real catalog place`);
      return placeByKey.get(key);
    });
    const assessment = stage3.assessDay(dayPlaces, stage3.VISIT_GUIDANCE, distance);
    assert.ok(assessment.visitMinutes, `${journey.title} has a summed on-site visit estimate`);
    assert.ok(assessment.visitMinutes[0] <= assessment.visitMinutes[1]);
    assert.ok(!assessment.warnings.some((warning) => /driving time|road distance|quãng đường đường bộ là/i.test(warning.message)), 'heuristics never claim a driving distance or time');
  }
}
const dalatDayOne = fixture.journeys[0].days[0].map((key) => placeByKey.get(key));
const dalatLodging = stage3.chooseLodgingRecommendation(dalatDayOne, '', distance, 5);
assert.ok(dalatLodging.best.members.length >= 2, 'the Dalat central-day fixture gets a source-pin cluster suggestion');
assert.ok(dalatLodging.best.members.every((entry) => entry.distanceKm <= 5), 'lodging clusters use labeled straight-line distance only');
const dalatDayThree = fixture.journeys[0].days[2].map((key) => placeByKey.get(key));
const dalatDistanceWarning = stage3.assessDay(dalatDayThree, stage3.VISIT_GUIDANCE, distance).warnings.find((warning) => warning.code === 'reference-gap');
assert.ok(dalatDistanceWarning && dalatDistanceWarning.straightLineKm > 15, 'the real Dalat fixture warns when Lang Biang and Cầu Đất reference pins are far apart');
const vungDayOne = fixture.journeys[1].days[0].map((key) => placeByKey.get(key));
assert.ok(stage3.assessDay(vungDayOne, stage3.VISIT_GUIDANCE, distance).warnings.some((warning) => warning.code === 'busy-day'), 'a four-stop Vung Tau day triggers the planning-density caution');
const distantFixture = [
  { key: 'fixture:a', name: 'A', regionId: 'dalat', referenceCoordinates: { latitude: 11, longitude: 108, status: 'source-backed' } },
  { key: 'fixture:b', name: 'B', regionId: 'dalat', referenceCoordinates: { latitude: 12, longitude: 108, status: 'source-backed' } },
];
const distantWarning = stage3.assessDay(distantFixture, {}, distance).warnings.find((warning) => warning.code === 'reference-gap');
assert.ok(distantWarning && distantWarning.straightLineKm > 15, 'distant-place warning is based on source/reference straight-line points');
assert.match(distantWarning.message, /đường thẳng/);

const html = fs.readFileSync(path.join(root, 'prototype-trip-planner/index.html'), 'utf8');
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML IDs remain unique');
for (const id of [
  ...stage3.COST_ITEMS.map((item) => item.input),
  ...stage3.COST_ITEMS.map((item) => `cost-basis-${item.id}`),
  'stay-rooms', 'stay-nights', 'stay-rate', 'apply-stay-estimate',
  'lodging-search-area', 'lodging-recommendation-text', 'hotel-search', 'booking-search', 'copy-lodging-all-days',
  'day-visit-summary', 'day-warnings', 'fuel-consumption', 'verified-distance',
]) assert.ok(ids.includes(id), `Stage 3 UI control #${id} exists`);
assert.ok(html.indexOf('coordinate-utils.js') < html.indexOf('stage3-utils.js') && html.indexOf('stage3-utils.js') < html.indexOf('planner.js'), 'utility scripts load before planner.js');
assert.match(html, /Giá phòng để trống đến khi bạn tra được/);
assert.match(html, /Không có tên khách sạn, giá, đánh giá hoặc phòng trống/);
assert.match(html, /không dùng khoảng cách chim bay thay đường lái xe/i);
assert.match(html, /Mỗi người/);

console.log('PASS: Stage 3 catalog coverage 30/30; one eligible ticket; cost math, unknown-state handling, shared/per-person conversion, rooms × nights, user-entered road-distance fuel, lodging clusters, on-site estimates, density/distance warnings, and required UI controls.');
