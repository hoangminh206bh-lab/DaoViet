/* J7 oracle and state tests for the personalized homepage; no browser or third-party dependency required. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../js/personalization-core.js');
const EXPECTED_INTERESTS = ['thien-nhien', 'chup-anh', 'yen-tinh', 'phieu-luu', 'van-hoa', 'am-thuc'];
const REGION_IDS = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'];
const ROOT = path.resolve(__dirname, '..');

const browserDocument = { dispatchEvent() {} };
const context = { document: browserDocument, console, CustomEvent: function (name, options) { this.type = name; this.detail = options?.detail; } };
context.window = context; // In a browser, window and globalThis are the same object.
const browserWindow = context;
vm.createContext(context);
for (const file of ['data/dalat.js', 'data/vung-tau.js', 'data/ha-giang.js', 'data/phan-thiet.js', 'js/home-catalog.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
}
const catalog = browserWindow.DAO_VIET_HOME_CATALOG;
assert.ok(catalog.isReady(), 'existing region scripts should satisfy the catalog without reloading');
const places = Array.from(catalog.getPlaces());
assert.equal(places.length, 77);
assert.deepEqual(Array.from(catalog.regionIds), REGION_IDS);
assert.equal(places.filter((place) => place.regionId === 'dalat').length, 23);
assert.equal(places.filter((place) => place.regionId === 'vung-tau').length, 16);
assert.equal(places.filter((place) => place.regionId === 'ha-giang').length, 19);
assert.equal(places.filter((place) => place.regionId === 'phan-thiet').length, 19);
/* Đợt 12: ba điểm chưa lưu tệp ảnh (nguồn chưa xác nhận quyền đăng lại) — bắt buộc có link ảnh gốc. */
const PENDING_PHOTO = new Set(['cho-xom-luoi', 'aqua-adventure', 'bao-tang-tra-long-dinh']);
for (const place of places) {
  assert.ok(place.recommendationReason, `${place.key} should expose its own reason`);
  if (PENDING_PHOTO.has(place.id)) {
    assert.ok(place.photoReference?.url && /^https:\/\//.test(place.photoReference.url),
      `${place.key} should point to the photo's original page`);
  } else {
    assert.ok(place.image?.file && place.image?.sourceUrl, `${place.key} should use a credited approved image`);
    assert.ok(fs.existsSync(path.join(ROOT, place.image.file)), `${place.key} image file should exist`);
  }
  const detailPage = `dia-danh/${place.regionId}/${encodeURIComponent(place.id)}.html`;
  assert.equal(place.detailUrl, detailPage);
  assert.ok(fs.existsSync(path.join(ROOT, detailPage)), `${place.key} detail link target page should exist`);
}

const viCollator = new Intl.Collator('vi', { sensitivity: 'base', numeric: true });
function independentOracle(data, selected, regionId) {
  const interestSet = new Set(selected);
  const rows = [];
  for (const place of data) {
    if (regionId !== 'all' && place.regionId !== regionId) continue;
    const matched = EXPECTED_INTERESTS.filter((id) => interestSet.has(id) && place.interests.includes(id));
    if (matched.length) rows.push({ key: place.key, id: place.id, regionId: place.regionId, name: place.name, matched });
  }
  rows.sort((a, b) => {
    if (a.matched.length !== b.matched.length) return b.matched.length - a.matched.length;
    const nameOrder = viCollator.compare(a.name, b.name);
    if (nameOrder) return nameOrder;
    const regionOrder = a.regionId < b.regionId ? -1 : a.regionId > b.regionId ? 1 : 0;
    if (regionOrder) return regionOrder;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return rows;
}

let oracleCases = 0;
for (let mask = 1; mask < (1 << EXPECTED_INTERESTS.length); mask++) {
  const selected = EXPECTED_INTERESTS.filter((_, bit) => mask & (1 << bit));
  for (const regionId of ['all', ...REGION_IDS]) {
    const actual = core.rankPlaces(places, selected, regionId).map((place) => ({
      key: place.key, id: place.id, regionId: place.regionId, name: place.name, matched: place.matchedInterests
    }));
    assert.deepEqual(actual, independentOracle(places, selected, regionId), `oracle mismatch for mask ${mask}, region ${regionId}`);
    oracleCases += 1;
  }
}
assert.equal(oracleCases, 315, 'must test all 63 non-empty interest combinations against all 5 region filters');
assert.deepEqual(core.rankPlaces(places, [], 'all'), [], 'no selected interests should return no results');
assert.deepEqual(core.rankPlaces(places, ['unknown-tag'], 'all'), [], 'unknown tags should not match');
// Gói 03: Xóm chài Long Sơn là điểm duy nhất của Vũng Tàu mang tag am-thuc (nhà bè, nghề nuôi thủy sản).
assert.deepEqual(core.rankPlaces(places, ['am-thuc'], 'vung-tau').map((place) => place.id), ['cho-xom-luoi', 'xom-chai-long-son'], 'Vung Tau + food resolves to the inner-city seafood market and the Long Son fishing hamlet');
assert.deepEqual(core.rankPlaces(places, ['vui-choi'], 'dalat'), [], 'Da Lat + play legitimately has no tagged destinations');
// Hai tầng gợi ý: nhóm "khớp đủ" (giao) đứng trước, "khớp một phần" (hợp) sau; giữ nguyên thứ tự đã xếp hạng.
{
  const twoInterest = core.rankPlaces(places, ['chup-anh', 'yen-tinh'], 'all');
  const tiers = core.groupByMatchTier(twoInterest, ['chup-anh', 'yen-tinh']);
  assert.equal(tiers.selectedCount, 2);
  assert.equal(tiers.full.length + tiers.partial.length, twoInterest.length, 'grouping must not drop or duplicate places');
  assert.ok(tiers.full.every((place) => place.matchedCount === 2), 'full tier keeps only places matching every selected interest');
  assert.ok(tiers.partial.every((place) => place.matchedCount < 2 && place.matchedCount > 0), 'partial tier keeps only places matching some selected interests');
  assert.deepEqual(tiers.full.concat(tiers.partial).map((place) => place.key), twoInterest.map((place) => place.key), 'grouping preserves the ranked order');
  const single = core.groupByMatchTier(core.rankPlaces(places, ['van-hoa'], 'all'), ['van-hoa']);
  assert.equal(single.selectedCount, 1);
  assert.equal(single.partial.length, 0, 'one interest cannot produce a partial tier');
  const dupe = core.groupByMatchTier(core.rankPlaces(places, ['van-hoa', 'unknown-tag'], 'all'), ['van-hoa', 'unknown-tag']);
  assert.equal(dupe.selectedCount, 1, 'unknown tags are ignored when counting selected interests');
  const empty = core.groupByMatchTier([], ['van-hoa']);
  assert.deepEqual(empty, { full: [], partial: [], selectedCount: 1 });
}


const sameIdDifferentRegion = [
  { key: 'dalat:shared-stop', id: 'shared-stop', regionId: 'dalat', name: 'Biển Xanh', interests: ['chup-anh'] },
  { key: 'vung-tau:shared-stop', id: 'shared-stop', regionId: 'vung-tau', name: 'Biển Xanh', interests: ['chup-anh'] }
];
assert.deepEqual(core.rankPlaces(sameIdDifferentRegion, ['chup-anh'], 'all').map((item) => item.key), ['dalat:shared-stop', 'vung-tau:shared-stop']);
const duplicateIdFavorites = core.sanitizeState({ version: 1, selectedInterests: [], region: 'all', favorites: ['dalat:shared-stop', 'vung-tau:shared-stop'] }, {
  regionIds: REGION_IDS, placeKeys: ['dalat:shared-stop', 'vung-tau:shared-stop']
});
assert.deepEqual(duplicateIdFavorites.favorites, ['dalat:shared-stop', 'vung-tau:shared-stop'], 'same place ID in two regions must remain independently addressable');

const knownKeys = places.map((place) => place.key);
const options = { regionIds: REGION_IDS, placeKeys: knownKeys };
const sanitized = core.sanitizeState({
  version: 1,
  selectedInterests: ['am-thuc', 'unknown-tag', 'am-thuc', 'chup-anh'],
  region: 'not-a-region',
  favorites: ['dalat:xuanhuong', 'dalat:xuanhuong', 'vung-tau:xuanhuong', 'xuanhuong', 'vung-tau:bai-sau', 2]
}, options);
assert.deepEqual(sanitized, {
  version: 1,
  selectedInterests: ['am-thuc', 'chup-anh'],
  region: 'all',
  favorites: ['dalat:xuanhuong', 'vung-tau:bai-sau']
});
assert.deepEqual(core.sanitizeState('{broken', options), { version: 1, selectedInterests: [], region: 'all', favorites: [] });
assert.deepEqual(core.sanitizeState({ version: 99, selectedInterests: ['am-thuc'], region: 'dalat', favorites: [] }, options), { version: 1, selectedInterests: [], region: 'all', favorites: [] });
const serialized = core.serializeState(sanitized, options);
assert.deepEqual(core.sanitizeState(serialized, options), sanitized, 'serialized IDs and region should survive a reload round-trip');
assert.deepEqual(Object.keys(JSON.parse(serialized)).sort(), ['favorites', 'region', 'selectedInterests', 'version']);

const historyEntry = core.makeHistoryEntry({ privateNote: 'must not enter browser history', favoriteKeys: ['dalat:ga'] }, 'results', {
  selectedInterests: ['am-thuc', 'unknown-tag', 'thien-nhien', 'am-thuc'], region: 'dalat', favorites: ['dalat:ga']
}, REGION_IDS);
assert.deepEqual(Object.keys(historyEntry).sort(), [core.HISTORY_SNAPSHOT_KEY, core.HISTORY_VIEW_KEY].sort(), 'history entries must whitelist only view and sanitized filter snapshot');
assert.deepEqual(historyEntry[core.HISTORY_SNAPSHOT_KEY], {
  version: 1, selectedInterests: ['thien-nhien', 'am-thuc'], region: 'dalat'
}, 'history snapshots should canonicalize known interest IDs and exclude favorites/other data');
const detailFocusEntry = core.setHistoryReturnFocus(historyEntry, { placeKey: 'dalat:ga', target: 'image' }, REGION_IDS);
assert.deepEqual(core.readHistoryEntry(detailFocusEntry, REGION_IDS), {
  view: 'results',
  snapshot: { version: 1, selectedInterests: ['thien-nhien', 'am-thuc'], region: 'dalat' },
  returnView: null,
  returnFocus: { placeKey: 'dalat:ga', target: 'image' }
});
assert.equal(core.readHistoryEntry(core.setHistoryReturnFocus(historyEntry, { placeKey: 'other-region:ga', target: 'image' }, REGION_IDS), REGION_IDS).returnFocus, null);
assert.deepEqual(core.readHistoryEntry(core.setHistoryReturnFocus(historyEntry, { target: 'results-favorites', email: 'not-stored' }, REGION_IDS), REGION_IDS).returnFocus, { target: 'results-favorites' });
assert.equal(core.readHistoryEntry(core.setHistoryReturnFocus(historyEntry, { target: 'arbitrary-selector' }, REGION_IDS), REGION_IDS).returnFocus, null);
assert.deepEqual(core.readHistoryEntry(core.clearHistoryReturnFocus(detailFocusEntry), REGION_IDS).returnFocus, null);
const favoritesHistoryEntry = core.makeHistoryEntry(null, 'favorites', sanitized, REGION_IDS, 'results');
assert.equal(core.readHistoryEntry(favoritesHistoryEntry, REGION_IDS).returnView, 'results', 'a favorites deep link should know whether its in-page return target was results');
assert.equal(core.readHistoryEntry(core.clearHistoryReturnFocus(favoritesHistoryEntry), REGION_IDS).returnView, 'results', 'clearing a focus marker must preserve a safe return-view marker');
const untrustedHistory = core.readHistoryEntry({
  [core.HISTORY_VIEW_KEY]: 'results',
  [core.HISTORY_SNAPSHOT_KEY]: { version: 1, selectedInterests: ['unknown-tag', 'am-thuc', 'am-thuc'], region: 'not-a-region', favorites: ['dalat:ga'], placeName: 'must not survive' },
  [core.HISTORY_RETURN_FOCUS_KEY]: { placeKey: 'dalat:bad-id!', target: 'image' },
  privateNote: 'must not survive'
}, REGION_IDS);
assert.deepEqual(untrustedHistory, { view: 'results', snapshot: { version: 1, selectedInterests: ['am-thuc'], region: 'all' }, returnView: null, returnFocus: null });

const reset = core.sanitizeState({ ...sanitized, selectedInterests: [], region: 'all' }, options);
assert.deepEqual(reset.favorites, sanitized.favorites, 'clearing preferences/region must not clear favorites');

function makeMockStorage({ failGet = false, failSet = false, failRemove = false } = {}) {
  const values = new Map();
  return {
    values,
    getItem(key) { if (failGet) throw new Error('get blocked'); return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (failSet) throw new Error('set blocked'); values.set(key, String(value)); },
    removeItem(key) { if (failRemove) throw new Error('remove blocked'); values.delete(key); }
  };
}
const persistent = makeMockStorage();
const normalStore = core.createStorage(() => persistent);
assert.equal(normalStore.read(core.STORAGE_KEY), null);
assert.equal(normalStore.write(core.STORAGE_KEY, serialized), true);
assert.equal(normalStore.read(core.STORAGE_KEY), serialized);
assert.equal(normalStore.isPersistent(), true);
assert.equal(normalStore.remove(core.STORAGE_KEY), true);
assert.equal(normalStore.read(core.STORAGE_KEY), null);

const fullyBlockedStore = core.createStorage(() => { throw new Error('storage access blocked'); });
assert.equal(fullyBlockedStore.read(core.STORAGE_KEY), null);
assert.equal(fullyBlockedStore.isPersistent(), false);
assert.equal(fullyBlockedStore.write(core.STORAGE_KEY, serialized), false);
assert.equal(fullyBlockedStore.read(core.STORAGE_KEY), serialized, 'blocked storage should fall back to in-page memory');
assert.equal(fullyBlockedStore.remove(core.STORAGE_KEY), false);
assert.equal(fullyBlockedStore.read(core.STORAGE_KEY), null);

const setBlockedStore = core.createStorage(() => makeMockStorage({ failSet: true }));
assert.equal(setBlockedStore.write(core.STORAGE_KEY, serialized), false);
assert.equal(setBlockedStore.read(core.STORAGE_KEY), serialized);
assert.equal(setBlockedStore.isPersistent(), false);

const removeBlockedStorage = makeMockStorage({ failRemove: true });
removeBlockedStorage.values.set(core.STORAGE_KEY, serialized);
const removeBlockedStore = core.createStorage(() => removeBlockedStorage);
assert.equal(removeBlockedStore.read(core.STORAGE_KEY), serialized);
assert.equal(removeBlockedStore.remove(core.STORAGE_KEY), false);
assert.equal(removeBlockedStore.read(core.STORAGE_KEY), null, 'a blocked remove must be safely shadowed in memory');

console.log(`PASS: ${oracleCases}/189 ranked combinations, empty/no-match, stable tie and cross-region IDs, local-only state validation, and storage get/set/remove fallbacks.`);
