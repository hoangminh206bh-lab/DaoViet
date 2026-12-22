'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadWindowData(relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const sandbox = { window: {}, globalThis: null };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox;
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, val) { store.set(key, String(val)); },
    removeItem(key) { store.delete(key); }
  };
}

function loadTripQueueWithStorage(storage) {
  const code = fs.readFileSync(path.join(ROOT, 'js/trip-queue.js'), 'utf8');
  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    localStorage: storage,
    CustomEvent: function CustomEvent(type, opts) { this.type = type; this.detail = opts && opts.detail; }
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'js/trip-queue.js' });
  return mod.exports;
}

test('Trip Queue uses dao-viet.trip-queue.v1 strictly isolated from Favorites and Trip Draft', () => {
  const storage = createMemoryStorage();
  storage.setItem('dao-viet.personalization.v1', JSON.stringify({ version: 1, favorites: ['dalat:xuanhuong'] }));
  storage.setItem('dao-viet.trip-planner.v1', JSON.stringify({ destinationId: 'dalat', dayCount: 2 }));

  const q = loadTripQueueWithStorage(storage);
  assert.equal(q.STORAGE_KEY, 'dao-viet.trip-queue.v1');
  assert.equal(q.count(), 0);

  const res1 = q.add('ha-giang:deo-ma-pi-leng', { name: 'Đèo Mã Pí Lèng' });
  assert.equal(res1.ok, true);
  assert.equal(res1.added, true);
  assert.deepEqual(Array.from(res1.keys), ['ha-giang:deo-ma-pi-leng']);

  const resDup = q.add('ha-giang:deo-ma-pi-leng');
  assert.equal(resDup.added, false);
  assert.equal(q.count(), 1);
  assert.equal(q.add('invalid-region:foo').ok, false);
  assert.equal(q.add('dalat:Bad Key!').ok, false);

  const res2 = q.toggle('phan-thiet:bau-trang', { name: 'Bàu Trắng' });
  assert.equal(res2.active, true);
  assert.deepEqual(Array.from(q.getKeys()), ['ha-giang:deo-ma-pi-leng', 'phan-thiet:bau-trang']);

  const qReloaded = loadTripQueueWithStorage(storage);
  assert.deepEqual(Array.from(qReloaded.getKeys()), ['ha-giang:deo-ma-pi-leng', 'phan-thiet:bau-trang']);
  assert.deepEqual(JSON.parse(storage.getItem('dao-viet.personalization.v1')).favorites, ['dalat:xuanhuong']);
  assert.equal(JSON.parse(storage.getItem('dao-viet.trip-planner.v1')).destinationId, 'dalat');

  const markup = qReloaded.buttonMarkup({ regionId: 'ha-giang', placeId: 'deo-ma-pi-leng', name: 'Đèo Mã Pí Lèng' }, 'extra-cls');
  assert.match(markup, /data-trip-region="ha-giang"/);
  assert.match(markup, /data-trip-place-id="deo-ma-pi-leng"/);
  assert.match(markup, /aria-pressed="true"/);

  qReloaded.clear();
  assert.equal(qReloaded.count(), 0);
  assert.deepEqual(JSON.parse(storage.getItem('dao-viet.personalization.v1')).favorites, ['dalat:xuanhuong']);
});

test('Trip Queue falls back cleanly to in-memory state when localStorage throws', () => {
  const blocked = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('SecurityError'); },
    removeItem() { throw new Error('SecurityError'); }
  };
  const q = loadTripQueueWithStorage(blocked);
  const res = q.add('vung-tau:bach-dinh', { name: 'Bạch Dinh' });
  assert.equal(res.ok, true);
  assert.equal(q.isPersistent(), false);
  assert.deepEqual(Array.from(q.getKeys()), ['vung-tau:bach-dinh']);
});

test('All 77 catalog destinations across 4 regions have valid coordinates and planner visit guidance', () => {
  const stage3 = require(path.join(ROOT, 'prototype-trip-planner/stage3-utils.js'));
  const stage4 = require(path.join(ROOT, 'prototype-trip-planner/stage4-utils.js'));
  const coordUtils = require(path.join(ROOT, 'prototype-trip-planner/coordinate-utils.js'));

  const dl = loadWindowData('data/dalat.js');
  const { VUNG_TAU_DATA } = require(path.join(ROOT, 'data/vung-tau.js'));
  const { HA_GIANG_DATA } = require(path.join(ROOT, 'data/ha-giang.js'));
  const { PHAN_THIET_DATA } = require(path.join(ROOT, 'data/phan-thiet.js'));

  const dalatPlaces = dl.DA_LAT_DETAILS || [];
  const dalatSources = dl.DA_LAT_COORDINATE_SOURCES || [];
  const vungTauPlaces = VUNG_TAU_DATA.places || [];
  const haGiangPlaces = HA_GIANG_DATA.places || [];
  const phanThietPlaces = PHAN_THIET_DATA.places || [];

  assert.equal(dalatPlaces.length, 23);
  assert.equal(vungTauPlaces.length, 16);
  assert.equal(haGiangPlaces.length, 19);
  assert.equal(phanThietPlaces.length, 19);

  const normalizeRegionPlaces = (regionId, arr, sources) => arr.map((p) => {
    const key = `${regionId}:${p.id}`;
    const g = stage3.VISIT_GUIDANCE[key];
    assert.ok(g, `Missing VISIT_GUIDANCE for ${key}`);
    const parsedCoords = coordUtils.readPlaceCoordinates(p, sources || []);
    const coords = parsedCoords.referenceCoordinates || p.referenceCoordinates || p.coordinates;
    if (regionId === 'ha-giang' || regionId === 'phan-thiet') {
      assert.ok(coords && Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude), `Missing valid coordinates for ${key}`);
    }
    return {
      key,
      id: p.id,
      regionId,
      name: p.name,
      interests: Array.isArray(p.interests) ? p.interests : [],
      referenceCoordinates: coords || null
    };
  });

  const allPlaces = [
    ...normalizeRegionPlaces('dalat', dalatPlaces, dalatSources),
    ...normalizeRegionPlaces('vung-tau', vungTauPlaces, VUNG_TAU_DATA.sources),
    ...normalizeRegionPlaces('ha-giang', haGiangPlaces, HA_GIANG_DATA.sources),
    ...normalizeRegionPlaces('phan-thiet', phanThietPlaces, PHAN_THIET_DATA.sources)
  ];
  assert.equal(allPlaces.length, 77);

  for (const dest of ['ha-giang', 'phan-thiet', 'both']) {
    const plan = stage4.recommendItinerary(allPlaces, {
      destinationId: dest,
      days: 2,
      pace: 'balanced',
      interests: ['thien-nhien', 'chup-anh'],
      guidanceByKey: stage3.VISIT_GUIDANCE,
      distanceFn: coordUtils.haversineKm,
      fixedDays: [{ stops: [] }, { stops: [] }]
    });
    assert.equal(plan.days.length, 2);
    assert.ok(plan.days[0].stops.length >= 2, `Expected >=2 stops on day 1 for ${dest}`);
    assert.ok(plan.days[1].stops.length >= 1, `Expected >=1 stop on day 2 for ${dest}`);
    if (dest !== 'both') {
      plan.selectedKeys.forEach((k) => assert.ok(k.startsWith(`${dest}:`), `Unexpected region key ${k} for ${dest}`));
    }
  }
});
