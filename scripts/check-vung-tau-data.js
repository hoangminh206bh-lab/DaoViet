'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { VUNG_TAU_DATA, VUNG_TAU_COORDINATE_BOUNDS, VUNG_TAU_POINT_TYPES, buildGoogleMapsUrl } = require('../data/vung-tau.js');

const EXPECTED_PLACE_IDS = [
  'bai-sau',
  'thap-quang-truong-tam-thang',
  'bach-dinh',
  'bai-truoc',
  'hai-dang-vung-tau',
  'mui-nghinh-phong',
  'tuong-chua-kito-vua',
  'dinh-than-thang-tam',
];
const EXPECTED_GROUPS = {
  'bien-do-pho': 'Biển và dạo phố',
  'canh-quan-kham-pha': 'Cảnh quan và khám phá',
  'van-hoa-di-san': 'Văn hóa và di sản',
};
const VALID_STATUSES = new Set(['verified', 'source_checked', 'partial', 'unverified', 'editorial_research']);
const VALID_POINT_TYPES = new Set(VUNG_TAU_POINT_TYPES);
const VALID_CLAIM_KINDS = new Set(['source_fact', 'editorial_hint']);

function validateData(data) {
  const errors = [];
  const error = (path, message) => errors.push(`${path}: ${message}`);
  if (!data || data.destination?.id !== 'vung-tau') error('destination.id', 'must be vung-tau');
  if (!Array.isArray(data?.groups) || !Array.isArray(data?.places) || !Array.isArray(data?.sources)) {
    error('root', 'groups, places and sources must be arrays');
    return errors;
  }

  const groupsById = new Map();
  data.groups.forEach((group, index) => {
    if (!group || typeof group.id !== 'string' || !group.id.trim()) error(`groups[${index}].id`, 'must be a non-empty string');
    else if (groupsById.has(group.id)) error(`groups[${index}].id`, `duplicate group ID ${group.id}`);
    else groupsById.set(group.id, group);
  });
  for (const [id, name] of Object.entries(EXPECTED_GROUPS)) {
    if (groupsById.get(id)?.name !== name) error('groups', `expected group ${id} with label ${name}`);
  }
  if (data.groups.length !== Object.keys(EXPECTED_GROUPS).length) error('groups', 'must contain exactly the three approved groups');

  const sourcesById = new Map();
  data.sources.forEach((source, index) => {
    if (!source || typeof source.id !== 'string' || !source.id.trim()) error(`sources[${index}].id`, 'must be a non-empty string');
    else if (sourcesById.has(source.id)) error(`sources[${index}].id`, `duplicate source ID ${source.id}`);
    else sourcesById.set(source.id, source);
    if (source && (!source.url || !source.publisher || !/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn || ''))) error(`sources[${index}]`, 'url, publisher and ISO checkedOn date are required');
  });

  const sourceRefsValid = (refs, path, { required = true } = {}) => {
    if (!Array.isArray(refs) || (required && refs.length === 0)) {
      error(path, required ? 'must be a non-empty source ID array' : 'must be a source ID array');
      return;
    }
    refs.forEach((id) => {
      if (!sourcesById.has(id)) error(path, `unknown source ID ${id}`);
    });
  };
  const validateVerification = (verification, path) => {
    if (!verification || !VALID_STATUSES.has(verification.status)) error(`${path}.status`, 'missing or invalid verification status');
    if (!verification?.checkedOn || !/^\d{4}-\d{2}-\d{2}$/.test(verification.checkedOn)) error(`${path}.checkedOn`, 'must be an ISO calendar date');
  };
  const validateClaim = (claim, path, { operational = false } = {}) => {
    if (!claim || typeof claim !== 'object') { error(path, 'must be an object'); return; }
    if (!claim.text && claim.value === undefined && claim.amount === undefined) error(path, 'text, value or amount is required');
    if (!VALID_CLAIM_KINDS.has(claim.kind)) error(`${path}.kind`, 'must distinguish source_fact from editorial_hint');
    const sourceRequired = claim.kind === 'source_fact' || operational;
    sourceRefsValid(claim.sourceIds, `${path}.sourceIds`, { required: sourceRequired });
    validateVerification(claim.verification, `${path}.verification`);
    if (operational && claim.kind === 'source_fact' && (!Array.isArray(claim.sourceIds) || claim.sourceIds.length === 0)) {
      error(`${path}.sourceIds`, 'operational facts require at least one source');
    }
  };

  const groupMemberCounts = new Map([...groupsById.keys()].map((id) => [id, 0]));
  const placeIds = new Set();
  data.places.forEach((place, index) => {
    const path = `places[${index}]`;
    if (!place || typeof place.id !== 'string' || !place.id.trim()) { error(`${path}.id`, 'must be a non-empty string'); return; }
    if (placeIds.has(place.id)) error(`${path}.id`, `duplicate place ID ${place.id}`);
    placeIds.add(place.id);
    if (place.destinationId !== data.destination?.id) error(`${path}.destinationId`, 'must match destination.id');
    if (typeof place.name !== 'string' || !place.name.trim()) error(`${path}.name`, 'must be a non-empty string');
    if (!place.mapsSearch || typeof place.mapsSearch.query !== 'string' || !place.mapsSearch.query.trim()) error(`${path}.mapsSearch.query`, 'required Google Maps search query');
    if (place.mapsDirections !== undefined) {
      const directions = place.mapsDirections;
      if (!directions || typeof directions.url !== 'string' || !/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&\s]+$/.test(directions.url)) error(`${path}.mapsDirections.url`, 'must be a Google Maps directions link to a named destination');
      if (typeof directions?.hint !== 'string' || !directions.hint.trim()) error(`${path}.mapsDirections.hint`, 'required hint text');
      if (!directions?.sourceId || !sourcesById.has(directions.sourceId)) error(`${path}.mapsDirections.sourceId`, 'must reference a known source');
    }

    if (!Array.isArray(place.groupIds) || place.groupIds.length === 0) error(`${path}.groupIds`, 'must be a non-empty array');
    else {
      if (new Set(place.groupIds).size !== place.groupIds.length) error(`${path}.groupIds`, 'contains a duplicate group ID');
      place.groupIds.forEach((id) => {
        if (!groupsById.has(id)) error(`${path}.groupIds`, `unknown group ID ${id}`);
        else groupMemberCounts.set(id, groupMemberCounts.get(id) + 1);
      });
    }

    const content = place.content;
    if (content?.copyType !== 'editorial_draft') error(`${path}.content.copyType`, 'must distinguish editorial copy from sourced facts');
    for (const field of ['introduction', 'distinctiveness']) {
      if (typeof content?.[field] !== 'string' || !content[field].trim()) error(`${path}.content.${field}`, 'required non-empty text');
    }
    for (const field of ['experiences', 'preparation']) {
      if (!Array.isArray(content?.[field]) || content[field].length === 0 || content[field].some((item) => typeof item !== 'string' || !item.trim())) {
        error(`${path}.content.${field}`, 'must be a non-empty array of text');
      }
    }

    sourceRefsValid(place.sources, `${path}.sources`);
    validateVerification(place.verification, `${path}.verification`);
    if (!Array.isArray(place.facts) || place.facts.length === 0) error(`${path}.facts`, 'must contain sourced facts or explicit editorial claims');
    (Array.isArray(place.facts) ? place.facts : []).forEach((fact, factIndex) => validateClaim(fact, `${path}.facts[${factIndex}]`));

    const address = place.location?.address;
    if (address) {
      if (typeof address.text !== 'string' || !address.text.trim()) error(`${path}.location.address.text`, 'must be non-empty text');
      sourceRefsValid(address.sourceIds, `${path}.location.address.sourceIds`);
      validateVerification(address.verification, `${path}.location.address.verification`);
    }

    const point = place.location?.coordinates;
    if (point) {
      if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) error(`${path}.location.coordinates`, 'latitude and longitude must be numbers');
      else if (point.latitude < VUNG_TAU_COORDINATE_BOUNDS.minLat || point.latitude > VUNG_TAU_COORDINATE_BOUNDS.maxLat || point.longitude < VUNG_TAU_COORDINATE_BOUNDS.minLng || point.longitude > VUNG_TAU_COORDINATE_BOUNDS.maxLng) error(`${path}.location.coordinates`, 'outside configured Vung Tau bounds');
      if (!VALID_POINT_TYPES.has(point.pointType)) error(`${path}.location.coordinates.pointType`, 'must be entrance, attraction or public_access');
      sourceRefsValid(point.sourceIds, `${path}.location.coordinates.sourceIds`);
      if (!point.verifiedOn || !/^\d{4}-\d{2}-\d{2}$/.test(point.verifiedOn)) error(`${path}.location.coordinates.verifiedOn`, 'must be an ISO calendar date');
      if (point.verifiedOn !== point.verification?.checkedOn) error(`${path}.location.coordinates.verifiedOn`, 'must match verification.checkedOn');
      if (point.verification?.status !== 'verified') error(`${path}.location.coordinates.verification.status`, 'must be verified');
      validateVerification(point.verification, `${path}.location.coordinates.verification`);
    }

    if (place.practicalInfo !== undefined) validatePracticalInfo(place.practicalInfo, path, { error, sourceRefsValid, validateVerification, validateClaim });

    if (place.media !== undefined && !Array.isArray(place.media)) error(`${path}.media`, 'must be an array when present');
    (Array.isArray(place.media) ? place.media : []).forEach((image, imageIndex) => {
      const imagePath = `${path}.media[${imageIndex}]`;
      for (const key of ['author', 'sourceUrl', 'license', 'rightsStatus']) if (!image?.[key]) error(`${imagePath}.${key}`, 'required image rights/provenance metadata');
      if (!['approved', 'pending', 'rejected'].includes(image?.rightsStatus)) error(`${imagePath}.rightsStatus`, 'must be approved, pending or rejected');
      if (image?.rightsStatus !== 'approved') error(`${imagePath}.rightsStatus`, 'unapproved image must remain outside place.media');
      sourceRefsValid(image?.sourceIds, `${imagePath}.sourceIds`);
      validateVerification(image?.verification, `${imagePath}.verification`);
      if (image?.verification?.status !== 'verified') error(`${imagePath}.verification.status`, 'image must be verified before inclusion');
    });
  });

  for (const id of EXPECTED_PLACE_IDS) if (!placeIds.has(id)) error('places', `missing approved place ID ${id}`);
  for (const id of placeIds) if (!EXPECTED_PLACE_IDS.includes(id)) error('places', `unexpected place ID ${id}`);
  if (placeIds.size !== data.places.length) error('places', 'total place list contains duplicate IDs');
  for (const [id, count] of groupMemberCounts) if (count === 0) error(`groups.${id}`, 'group has no member place');
  return errors;
}

function validatePracticalInfo(info, path, context) {
  const { error, sourceRefsValid, validateVerification, validateClaim } = context;
  if (!info || typeof info !== 'object' || Array.isArray(info)) { error(`${path}.practicalInfo`, 'must be an object'); return; }
  const allowed = new Set(['openingHours', 'ticketPrices', 'suggestedDuration', 'rules', 'accessibility', 'safetyNotes']);
  for (const key of Object.keys(info)) if (!allowed.has(key)) error(`${path}.practicalInfo.${key}`, 'unknown field');

  if (info.openingHours !== undefined) {
    if (info.openingHours?.kind !== 'source_fact') error(`${path}.practicalInfo.openingHours.kind`, 'opening hours are operational facts and must use source_fact');
    validateClaim(info.openingHours, `${path}.practicalInfo.openingHours`, { operational: true });
  }
  if (info.ticketPrices !== undefined) {
    if (!Array.isArray(info.ticketPrices)) error(`${path}.practicalInfo.ticketPrices`, 'must be an array');
    else info.ticketPrices.forEach((price, i) => {
      const pricePath = `${path}.practicalInfo.ticketPrices[${i}]`;
      if (!price?.label || !Number.isFinite(price.amount) || typeof price.currency !== 'string' || !price.currency.trim()) error(pricePath, 'requires label, numeric amount and currency');
      if (price?.kind !== 'source_fact') error(`${pricePath}.kind`, 'ticket prices are operational facts and must use source_fact');
      validateClaim(price, pricePath, { operational: true });
    });
  }
  if (info.suggestedDuration !== undefined) {
    const duration = info.suggestedDuration;
    if (!Number.isFinite(duration?.value) || !duration?.unit) error(`${path}.practicalInfo.suggestedDuration`, 'requires numeric value and unit');
    validateClaim(duration, `${path}.practicalInfo.suggestedDuration`, { operational: duration?.kind === 'source_fact' });
  }
  for (const field of ['rules', 'accessibility', 'safetyNotes']) {
    if (info[field] === undefined) continue;
    if (!Array.isArray(info[field])) error(`${path}.practicalInfo.${field}`, 'must be an array');
    else info[field].forEach((item, i) => validateClaim(item, `${path}.practicalInfo.${field}[${i}]`, { operational: item?.kind === 'source_fact' }));
  }
}

function readWebpDimensions(filePath) {
  const bytes = fs.readFileSync(filePath);
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', `${filePath} must have a RIFF header`);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', `${filePath} must be a WebP`);
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunk = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (chunk === 'VP8X' && size >= 10) {
      return { width: 1 + bytes.readUIntLE(data + 4, 3), height: 1 + bytes.readUIntLE(data + 7, 3) };
    }
    if (chunk === 'VP8L' && size >= 5 && bytes[data] === 0x2f) {
      return {
        width: 1 + (((bytes[data + 2] & 0x3f) << 8) | bytes[data + 1]),
        height: 1 + (((bytes[data + 2] & 0xc0) << 6) | (bytes[data + 3] << 8) | bytes[data + 4]),
      };
    }
    if (chunk === 'VP8 ' && size >= 10 && bytes[data + 3] === 0x9d && bytes[data + 4] === 0x01 && bytes[data + 5] === 0x2a) {
      return { width: bytes.readUInt16LE(data + 6) & 0x3fff, height: bytes.readUInt16LE(data + 8) & 0x3fff };
    }
    offset = data + size + (size & 1);
  }
  throw new Error(`${filePath} has no recognized WebP dimension chunk`);
}

function run() {
  const errors = validateData(VUNG_TAU_DATA);
  assert.deepEqual(errors, [], `Data validation failed:\n${errors.join('\n')}`);
  assert.equal(VUNG_TAU_DATA.places.length, 8, 'must contain exactly the eight approved places');
  assert.deepEqual(VUNG_TAU_DATA.places.map((place) => place.id), EXPECTED_PLACE_IDS, 'place IDs/order must match the approved list');
  assert.equal(new Set(VUNG_TAU_DATA.places.map((place) => place.id)).size, 8, 'total place list must have unique IDs');
  // The public Vũng Tàu edition requires one primary image at every stop.
  const expectedImageCounts = { 'bai-sau': 2, 'thap-quang-truong-tam-thang': 1, 'bach-dinh': 2, 'bai-truoc': 2, 'hai-dang-vung-tau': 2, 'mui-nghinh-phong': 2, 'tuong-chua-kito-vua': 2, 'dinh-than-thang-tam': 2 };
  for (const place of VUNG_TAU_DATA.places) {
    if (place.photoReferenceId) {
      const source = VUNG_TAU_DATA.sources.find((item) => item.id === place.photoReferenceId);
      assert.ok(source && new URL(source.url).protocol === 'https:', `${place.id} external photo reference needs an HTTPS source`);
      assert.ok(source.title && source.publisher, `${place.id} external photo reference needs an editorial label`);
    }
    assert.equal(place.media.length, expectedImageCounts[place.id], `${place.id} image inclusion must match the approved image scope`);
    assert.equal(place.media.filter((image) => image.role === 'primary').length, 1, `${place.id} requires exactly one primary image`);
    assert.equal(place.media[0].role, 'primary', `${place.id} primary image must come first`);
    for (const image of place.media) {
      const imagePath = require('node:path').join(__dirname, '..', image.file);
      assert.ok(image.file && fs.existsSync(imagePath), `${place.id} local image file must exist`);
      assert.ok(image.alt && image.width > 0 && image.height > 0, `${place.id} image needs useful alt text and intrinsic dimensions`);
      assert.deepEqual(readWebpDimensions(imagePath), { width: image.width, height: image.height }, `${place.id} declared dimensions must match the WebP header`);
      if (['thap-quang-truong-tam-thang', 'tuong-chua-kito-vua'].includes(place.id)) assert.equal(image.useContext, 'noncommercial-editorial');
      const canonicalLicenses = {
        'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
        'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
        'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
        'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
        'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
        'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
        'Public domain': `https://commons.wikimedia.org/wiki/File:Sau_Beach_in_Vungtau.jpg#Licensing`,
      };
      if (image.license === 'Public domain') assert.ok(String(image.licenseUrl).startsWith('https://commons.wikimedia.org/wiki/File:'), `${place.id} public-domain image needs a Commons file page`);
      else assert.equal(image.licenseUrl, canonicalLicenses[image.license], `${place.id} license link must be the canonical URL`);
      const imageSource = VUNG_TAU_DATA.sources.find((source) => source.id === image.sourceIds[0]);
      assert.equal(imageSource?.checkedOn, image.verification.checkedOn, `${place.id} source and asset must share the comparison date`);
    }
  }

  const optionalFieldsRemoved = structuredClone(VUNG_TAU_DATA);
  delete optionalFieldsRemoved.places[0].location;
  delete optionalFieldsRemoved.places[0].media;
  delete optionalFieldsRemoved.places[0].practicalInfo;
  assert.deepEqual(validateData(optionalFieldsRemoved), [], 'optional fields may be omitted');

  const goodCoordinates = {
    location: { coordinates: {
      latitude: 10.35, longitude: 107.08, pointType: 'entrance', sourceIds: ['vnat_vung_tau_48h'],
      verifiedOn: '2026-12-12', verification: { status: 'verified', checkedOn: '2026-12-12' },
    } },
  };
  assert.match(buildGoogleMapsUrl(goodCoordinates), /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=10\.35%2C107\.08$/);
  assert.equal(buildGoogleMapsUrl(goodCoordinates, []), null, 'source must resolve to a valid record');
  assert.equal(buildGoogleMapsUrl(goodCoordinates, [{ id: 'vnat_vung_tau_48h', url: 'https://example.test' }]), null, 'source record must carry publisher and checked date');
  assert.equal(buildGoogleMapsUrl(VUNG_TAU_DATA.places[0]), null, 'absent coordinate must not create a Maps URL');

  const browserSandbox = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('../data/vung-tau.js'), 'utf8'), browserSandbox);
  assert.equal(browserSandbox.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places.length, 8, 'plain-script loading exposes a namespaced browser global');
  assert.equal(browserSandbox.DA_LAT_DETAILS, undefined, 'browser module does not write to the Dalat global');

  const negativeCases = [];
  const duplicatePlaceId = structuredClone(VUNG_TAU_DATA);
  duplicatePlaceId.places[1].id = duplicatePlaceId.places[0].id;
  negativeCases.push([duplicatePlaceId, /duplicate place ID/]);
  const duplicateGroupId = structuredClone(VUNG_TAU_DATA);
  duplicateGroupId.places[0].groupIds.push(duplicateGroupId.places[0].groupIds[0]);
  negativeCases.push([duplicateGroupId, /duplicate group ID/]);
  const badDestination = structuredClone(VUNG_TAU_DATA);
  badDestination.places[0].destinationId = 'da-lat';
  negativeCases.push([badDestination, /must match destination.id/]);
  const emptyGroup = structuredClone(VUNG_TAU_DATA);
  emptyGroup.places.forEach((place) => { place.groupIds = place.groupIds.filter((id) => id !== 'van-hoa-di-san'); });
  negativeCases.push([emptyGroup, /group has no member place/]);
  const badSource = structuredClone(VUNG_TAU_DATA);
  badSource.places[0].facts[0].sourceIds = [];
  negativeCases.push([badSource, /source ID array/]);
  const noContent = structuredClone(VUNG_TAU_DATA);
  delete noContent.places[0].content.introduction;
  negativeCases.push([noContent, /content.introduction/]);
  negativeCases.forEach(([badData, pattern]) => assert.ok(validateData(badData).some((message) => pattern.test(message)), `expected error matching ${pattern}`));

  const validPracticalInfo = structuredClone(VUNG_TAU_DATA);
  validPracticalInfo.places[0].practicalInfo = {
    openingHours: { text: 'Theo lịch đăng của đơn vị', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } },
    ticketPrices: [{ label: 'Vé tham quan', amount: 0, currency: 'VND', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } }],
    suggestedDuration: { value: 45, unit: 'minutes', kind: 'editorial_hint', sourceIds: [], verification: { status: 'editorial_research', checkedOn: '2026-12-12' } },
    rules: [{ text: 'Tuân thủ chỉ dẫn tại chỗ', kind: 'editorial_hint', sourceIds: [], verification: { status: 'editorial_research', checkedOn: '2026-12-12' } }],
    accessibility: [],
    safetyNotes: [{ text: 'Kiểm tra cảnh báo hiện hành', kind: 'editorial_hint', sourceIds: [], verification: { status: 'editorial_research', checkedOn: '2026-12-12' } }],
  };
  assert.deepEqual(validateData(validPracticalInfo), [], 'defined practicalInfo structure should validate');

  const practicalMissingSource = structuredClone(VUNG_TAU_DATA);
  practicalMissingSource.places[0].practicalInfo = {
    openingHours: { text: '09:00–17:00', kind: 'source_fact', sourceIds: [], verification: { status: 'verified', checkedOn: '2026-12-12' } },
  };
  assert.ok(validateData(practicalMissingSource).some((message) => message.includes('practicalInfo.openingHours.sourceIds')));
  const practicalMissingDate = structuredClone(VUNG_TAU_DATA);
  practicalMissingDate.places[0].practicalInfo = {
    safetyNotes: [{ text: 'Theo nguồn', kind: 'source_fact', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'verified' } }],
  };
  assert.ok(validateData(practicalMissingDate).some((message) => message.includes('verification.checkedOn')));
  const practicalEditorialHours = structuredClone(VUNG_TAU_DATA);
  practicalEditorialHours.places[0].practicalInfo = {
    openingHours: { text: 'Mở cả ngày', kind: 'editorial_hint', sourceIds: [], verification: { status: 'editorial_research', checkedOn: '2026-12-12' } },
  };
  assert.ok(validateData(practicalEditorialHours).some((message) => message.includes('opening hours are operational facts')));

  const coordinateCases = [
    { ...goodCoordinates.location.coordinates, verification: { status: 'verified', checkedOn: '2026-12-11' } },

    { ...goodCoordinates.location.coordinates, latitude: 10.8 },
    { ...goodCoordinates.location.coordinates, latitude: '10.35' },
    { ...goodCoordinates.location.coordinates, sourceIds: [] },
    { ...goodCoordinates.location.coordinates, verifiedOn: '' },
    { ...goodCoordinates.location.coordinates, pointType: 'photo_geotag' },
    { ...goodCoordinates.location.coordinates, verification: { status: 'partial', checkedOn: '2026-12-12' } },
  ];
  for (const point of coordinateCases) {
    const badPointPlace = { location: { coordinates: point } };
    assert.equal(buildGoogleMapsUrl(badPointPlace), null, 'ineligible coordinate must not produce Maps URL');
    const candidate = structuredClone(VUNG_TAU_DATA);
    candidate.places[0].location = { coordinates: point };
    assert.ok(validateData(candidate).some((message) => message.includes('location.coordinates')));
  }

  const incompleteImage = structuredClone(VUNG_TAU_DATA);
  incompleteImage.places[0].media.push({ author: 'Example', sourceUrl: 'https://example.invalid', license: 'Unknown', rightsStatus: 'pending', sourceIds: ['vnat_vung_tau_48h'], verification: { status: 'source_checked', checkedOn: '2026-12-12' } });
  assert.ok(validateData(incompleteImage).some((message) => message.includes('unapproved image must remain outside place.media')), 'pending-rights images cannot enter the dataset media list');
  const missingImageRights = structuredClone(VUNG_TAU_DATA);
  missingImageRights.places[0].media.push({ author: 'Example', sourceUrl: 'https://example.invalid', license: 'Unknown', sourceIds: [], verification: { status: 'source_checked' } });
  assert.ok(validateData(missingImageRights).some((message) => message.includes('rightsStatus')));
  assert.equal(buildGoogleMapsUrl({ location: { coordinates: { ...goodCoordinates.location.coordinates, verification: { status: 'partial', checkedOn: '2026-12-12' } } } }), null);

  console.log('PASS: exactly 8 approved POIs; 3 non-empty groups; content/source/verification; optional practicalInfo; coordinate provenance/bounds/Maps gates; media rights metadata.');
}

if (require.main === module) run();
module.exports = { validateData, validatePracticalInfo, run, VUNG_TAU_COORDINATE_BOUNDS };
