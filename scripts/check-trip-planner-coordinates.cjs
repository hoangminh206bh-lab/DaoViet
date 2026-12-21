'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { VUNG_TAU_DATA } = require('../data/vung-tau.js');
const coordinateUtils = require('../prototype-trip-planner/coordinate-utils.js');

const dalatSandbox = {};
dalatSandbox.window = dalatSandbox;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../data/dalat.js'), 'utf8'), dalatSandbox, { filename: 'data/dalat.js' });

const dalatPlaces = Array.from(dalatSandbox.DA_LAT_DETAILS);
const dalatSources = Array.from(dalatSandbox.DA_LAT_COORDINATE_SOURCES || []);
assert.ok(Array.isArray(dalatPlaces), 'Dalat detail catalog should load through its browser global');
const catalog = dalatPlaces.map((place) => ({
  key: `dalat:${place.id}`,
  name: place.name,
  ...coordinateUtils.readPlaceCoordinates(place, dalatSources),
})).concat(VUNG_TAU_DATA.places.map((place) => ({
  key: `vung-tau:${place.id}`,
  name: place.name,
  ...coordinateUtils.readPlaceCoordinates(place, VUNG_TAU_DATA.sources),
})));
assert.equal(catalog.length, 39, 'the planner reads the actual catalog of 23 Dalat and 16 Vung Tau places');
// Tuyến cáp treo Đà Lạt và Xóm chài Long Sơn chưa có toạ độ đã đối chiếu (Xóm chài chỉ dùng
// mapsSearch vì toạ độ Nhà Lớn/tâm đảo/vị trí camera không phải cửa vào), nên các mục này
// được phép thiếu pin tham khảo (đợt 12 thêm Bảo tàng Trà Long Đỉnh vì chưa có toạ độ đã đối chiếu). Mọi địa danh còn lại vẫn phải có nguồn toạ độ.
const NO_SOURCE_COORDINATE = ['dalat:cap-treo-da-lat', 'dalat:bao-tang-tra-long-dinh', 'vung-tau:xom-chai-long-son'];
const pinned = catalog.filter((place) => !NO_SOURCE_COORDINATE.includes(place.key));
assert.equal(catalog.length - pinned.length, 3, 'exactly three catalog entries intentionally have no reference pin');

const sourceBackedReferences = catalog.filter((place) => place.referenceCoordinates?.status === 'source-backed');
assert.equal(sourceBackedReferences.length, 36, '36 of the 39 catalog destinations have source-backed reference coordinates');
assert.equal(catalog.filter((place) => place.referenceCoordinates).length, 36, 'only the cable-car entry, Bảo tàng Trà Long Đỉnh and Xóm chài Long Sơn lack a reference coordinate');
assert.equal(catalog.filter((place) => place.accessPoint).length, 0, 'no unverified entrances are presented as access points');
assert.equal(catalog.filter((place) => place.coordinates?.status === 'source-backed').length, 36, 'source-backed references are available only as labeled reference anchors');
assert.equal(catalog.filter((place) => place.coordinates?.status === 'verified').length, 0, 'none of the catalog locations is promoted to verified');
assert.deepEqual(
  catalog.filter((place) => !place.referenceCoordinates).map((place) => place.key),
  NO_SOURCE_COORDINATE,
  'only the cable-car entry, Bảo tàng Trà Long Đỉnh and Xóm chài Long Sơn have no reference pin'
);
for (const place of sourceBackedReferences) {
  assert.ok(place.referenceCoordinates.sourceIds.length >= 1, `${place.key} has source IDs`);
  assert.ok(place.referenceCoordinates.sources.length >= 1, `${place.key} resolves to a real source record`);
  assert.ok(place.referenceCoordinates.sources.every((source) => /^https:\/\//.test(source.url)), `${place.key} has HTTPS provenance links`);
  assert.ok(coordinateUtils.mapPointsForPlace(place).some((point) => point.status === 'source-backed'), `${place.key} renders a source-backed reference marker`);
}

const cauDatFarm = catalog.find((place) => place.key === 'dalat:caudat');
const langBiang = catalog.find((place) => place.key === 'dalat:langbiang');
for (const [place, expected] of [
  [cauDatFarm, { latitude: 11.8784149, longitude: 108.5595648, input: '11°52′46″ N, 108°33′28″ E', pdf: '#page=25' }],
  [langBiang, { latitude: 12.0206380, longitude: 108.4242885, input: '12°01′18″ N, 108°25′21″ E', pdf: '#page=116' }],
]) {
  assert.equal(place.referenceCoordinates.pointType, 'attraction', `${place.key} keeps the gazetteer-required attraction point type`);
  assert.equal(place.referenceCoordinates.status, 'source-backed', `${place.key} stays source-backed`);
  assert.equal(place.referenceCoordinates.sourceIds.length, 1, `${place.key} has one observed coordinate source, not a fabricated independent pair`);
  assert.ok(Math.abs(place.coordinates.latitude - expected.latitude) < 1e-7, `${place.key} has the EPSG:6960 WGS 84 latitude`);
  assert.ok(Math.abs(place.coordinates.longitude - expected.longitude) < 1e-7, `${place.key} has the EPSG:6960 WGS 84 longitude`);
  assert.equal(place.referenceCoordinates.transformation.sourceCrs, 'EPSG:4756');
  assert.equal(place.referenceCoordinates.transformation.targetCrs, 'EPSG:4326');
  assert.equal(place.referenceCoordinates.transformation.operation, 'EPSG:6960');
  assert.equal(place.referenceCoordinates.transformation.accuracyMetres, 1);
  assert.equal(place.referenceCoordinates.transformation.inputCoordinate, expected.input);
  assert.ok(place.referenceCoordinates.sources[0].url.endsWith(expected.pdf), `${place.key} links to the correct PDF page`);
  const mapped = coordinateUtils.mapPointsForPlace(place)[0];
  assert.equal(mapped.transformation.source.id, 'epsg_vn2000_wgs84_6960', `${place.key} exposes the coordinate-operation provenance`);
}

const proximityFixture = [
  { key: 'dalat:anchor', coordinates: { latitude: 11.9, longitude: 108.4, status: 'source-backed' } },
  { key: 'dalat:far', coordinates: { latitude: 12.0, longitude: 108.5, status: 'source-backed' } },
  { key: 'dalat:near', coordinates: { latitude: 11.91, longitude: 108.41, status: 'source-backed' } },
];
assert.deepEqual(coordinateUtils.sortPlacesByProximity(proximityFixture, 'dalat:anchor').map((place) => place.key), ['dalat:anchor', 'dalat:near', 'dalat:far']);
assert.deepEqual(coordinateUtils.nearestNeighborOrder(proximityFixture).map((place) => place.key), ['dalat:anchor', 'dalat:near', 'dalat:far']);
const clusters = coordinateUtils.suggestNearbyClusters(proximityFixture, 5);
assert.deepEqual(clusters.clusters.map((cluster) => cluster.members.map((place) => place.key)), [['dalat:anchor', 'dalat:near']]);
assert.deepEqual(clusters.isolated.map((place) => place.key), ['dalat:far']);
assert.ok(coordinateUtils.haversineKm(proximityFixture[0].coordinates, proximityFixture[2].coordinates) < 5, 'source-backed coordinates support only the straight-line proximity heuristic');

const fixtureSources = [
  { id: 'source-a', publisher: 'Survey A', url: 'https://example.test/a', checkedOn: '2026-12-16' },
  { id: 'source-b', publisher: 'Survey B', url: 'https://example.test/b', checkedOn: '2026-12-16' },
  { id: 'source-c', publisher: 'Survey C', url: 'https://example.test/c', checkedOn: '2026-12-16' },
  { id: 'source-d', publisher: 'Survey D', url: 'https://example.test/d', checkedOn: '2026-12-16' },
];
const goodPoint = {
  latitude: 10.35,
  longitude: 107.08,
  pointType: 'attraction',
  sourceIds: ['source-a', 'source-b'],
  verifiedOn: '2026-12-16',
  verification: { status: 'verified', checkedOn: '2026-12-16' },
};
const goodEntrance = {
  latitude: 10.351,
  longitude: 107.081,
  pointType: 'entrance',
  sourceIds: ['source-c', 'source-d'],
  verifiedOn: '2026-12-16',
  verification: { status: 'verified', checkedOn: '2026-12-16' },
};
const splitPlace = {
  key: 'fixture:split-pin',
  location: { coordinates: goodPoint },
  accessPoint: { label: 'Cổng khách phía đường mẫu', coordinates: goodEntrance },
};
const split = coordinateUtils.readPlaceCoordinates(splitPlace, fixtureSources);
assert.equal(split.coordinates, split.accessPoint.coordinates, 'only a verified access point is preferred as route/distance anchor');
assert.equal(split.coordinatesRole, 'access');
assert.equal(split.referenceCoordinates.latitude, goodPoint.latitude, 'reference location stays separate from the entrance');
assert.deepEqual(coordinateUtils.mapPointsForPlace({ key: splitPlace.key, ...split }).map((point) => point.role), ['reference', 'access']);

const sourceBackedFixture = coordinateUtils.readPlaceCoordinates({
  key: 'fixture:source-backed',
  location: { coordinates: {
    latitude: 10.352,
    longitude: 107.082,
    pointType: 'area_reference',
    sourceIds: ['source-a'],
    verification: { status: 'source-backed', checkedOn: '2026-12-16', note: 'Representative area point.' },
  } },
}, fixtureSources);
assert.equal(sourceBackedFixture.coordinates.status, 'source-backed', 'source-backed references may anchor only labeled straight-line estimates');
assert.equal(sourceBackedFixture.coordinatesRole, 'reference');
assert.equal(sourceBackedFixture.referenceCoordinates.status, 'source-backed');
assert.match(coordinateUtils.coordinateSummary(sourceBackedFixture), /ước tính chim bay sơ bộ/);
const sourceBackedMarker = coordinateUtils.mapPointsForPlace({ key: 'fixture:source-backed', ...sourceBackedFixture })[0];
assert.match(sourceBackedMarker.label, /không xác nhận lối vào hay đường đi/);
assert.equal(sourceBackedMarker.sources[0].id, 'source-a');

assert.equal(coordinateUtils.readPlaceCoordinates({ coordinateEvidence: { ...goodPoint } }, fixtureSources).coordinates, null, 'legacy evidence is not promoted');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...goodPoint, sourceIds: ['source-a'] } } }, fixtureSources).coordinates, null, 'one source cannot satisfy full verification');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...goodPoint, sourceIds: ['source-a', 'source-a'] } } }, fixtureSources).coordinates, null, 'duplicate IDs do not count as independent sources');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...goodPoint, verifiedOn: '2026-12-15' } } }, fixtureSources).coordinates, null, 'verification date mismatch is rejected');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...goodPoint, verifiedOn: '2026-02-30' } } }, fixtureSources).coordinates, null, 'invalid calendar date is rejected');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...goodPoint, latitude: '10.35' } } }, fixtureSources).coordinates, null, 'string coordinates are not coerced into numbers');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: goodEntrance } }, fixtureSources).coordinates, null, 'an entrance cannot be smuggled into the reference-location field');
assert.equal(coordinateUtils.readPlaceCoordinates({ accessPoint: { label: 'Ambiguous', coordinates: goodPoint } }, fixtureSources).coordinates, null, 'an attraction cannot masquerade as an entrance');
assert.equal(coordinateUtils.readPlaceCoordinates({ accessPoint: { label: '', coordinates: goodEntrance } }, fixtureSources).coordinates, null, 'an unlabeled access point is not shown');
assert.equal(coordinateUtils.readPlaceCoordinates({ location: { coordinates: { ...sourceBackedFixture.referenceCoordinates, verifiedOn: '2026-12-16' } } }, fixtureSources).referenceCoordinates, null, 'source-backed must not carry a verifiedOn claim');

const audit = fs.readFileSync(path.join(__dirname, '../prototype-trip-planner/COORDINATE-AUDIT.md'), 'utf8');
const auditKeys = Array.from(audit.matchAll(/^\| `((?:dalat|vung-tau):[^`]+)` \|/gm), (match) => match[1]).sort();
const catalogKeys = catalog.map((place) => place.key).sort();
assert.deepEqual(auditKeys, catalogKeys, 'the research matrix has exactly one row for every current catalog place');
const html = fs.readFileSync(path.join(__dirname, '../prototype-trip-planner/index.html'), 'utf8');
const planner = fs.readFileSync(path.join(__dirname, '../prototype-trip-planner/planner.js'), 'utf8');
assert.ok(html.indexOf('coordinate-utils.js') !== -1 && html.indexOf('coordinate-utils.js') < html.indexOf('planner.js'), 'coordinate gates load before the planner');
assert.ok(html.includes('id="nearby-anchor"') && html.includes('id="suggest-place-clusters"'), 'the real planner exposes proximity sorting and clusters');
assert.ok(html.includes('id="auto-order-stops"') && html.includes('id="measure-route"'), 'the real planner exposes straight-line measurement and preliminary order');
const externalRouteStart = planner.indexOf('function buildExternalRouteUrl(route)');
const externalRouteEnd = planner.indexOf('function openExternalDirections(url)', externalRouteStart);
assert.ok(externalRouteStart >= 0 && externalRouteEnd > externalRouteStart, 'the external Maps link builder exists');
assert.doesNotMatch(planner.slice(externalRouteStart, externalRouteEnd), /coordinates|latitude|longitude/, 'source-backed reference coordinates never enter external Directions URLs');
assert.match(html, /không phải quãng đường bộ hoặc thời gian lái xe/i);
assert.match(html, /không xác nhận lối vào/i);

console.log('PASS: 39 real catalog places (36 with a source-backed pin) resolve to source-backed references; Cầu Đất/Lang Biang keep the requested attraction pointType and EPSG:6960 WGS 84 conversion; Haversine, proximity sort, cluster and preliminary-order helpers accept references; accessPoint stays empty and external Maps links remain name-based.');
