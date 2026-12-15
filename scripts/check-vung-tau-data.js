'use strict';

const assert = require('node:assert/strict');
const { VUNG_TAU_DATA, buildGoogleMapsUrl } = require('../data/vung-tau.js');

const ALLOWED_PLACE_IDS = new Set([
  'bai-sau',
  'thap-quang-truong-tam-thang',
  'bach-dinh',
]);
const VALID_VERIFICATION_STATUSES = new Set([
  'verified',
  'source_checked',
  'partial',
  'unverified',
  'editorial_research',
]);
const VUNG_TAU_BOUNDS = { minLat: 10.2, maxLat: 10.6, minLng: 106.8, maxLng: 107.4 };

function validateData(data) {
  const errors = [];
  const error = (path, message) => errors.push(`${path}: ${message}`);

  if (!data || !data.destination || data.destination.id !== 'vung-tau') {
    error('destination.id', 'must be vung-tau');
  }
  if (!Array.isArray(data?.groups) || !Array.isArray(data?.places) || !Array.isArray(data?.sources)) {
    error('root', 'groups, places and sources must be arrays');
    return errors;
  }

  const groupsById = new Map();
  data.groups.forEach((group, index) => {
    if (!group || typeof group.id !== 'string' || !group.id.trim()) {
      error(`groups[${index}].id`, 'must be a non-empty string');
    } else if (groupsById.has(group.id)) {
      error(`groups[${index}].id`, `duplicate group ID ${group.id}`);
    } else {
      groupsById.set(group.id, group);
    }
  });

  const sourcesById = new Map();
  data.sources.forEach((source, index) => {
    if (!source || typeof source.id !== 'string' || !source.id.trim()) {
      error(`sources[${index}].id`, 'must be a non-empty string');
    } else if (sourcesById.has(source.id)) {
      error(`sources[${index}].id`, `duplicate source ID ${source.id}`);
    } else {
      sourcesById.set(source.id, source);
    }
    if (source && (!source.url || !source.publisher || !source.checkedOn)) {
      error(`sources[${index}]`, 'url, publisher and checkedOn are required');
    }
  });

  const placeIds = new Set();
  const sourceRefsValid = (refs, path) => {
    if (!Array.isArray(refs)) {
      error(path, 'source references must be an array');
      return;
    }
    refs.forEach((id) => {
      if (!sourcesById.has(id)) error(path, `unknown source ID ${id}`);
    });
  };

  data.places.forEach((place, index) => {
    const path = `places[${index}]`;
    if (!place || typeof place.id !== 'string' || !place.id.trim()) {
      error(`${path}.id`, 'must be a non-empty string');
      return;
    }
    if (placeIds.has(place.id)) error(`${path}.id`, `duplicate place ID ${place.id}`);
    placeIds.add(place.id);
    if (!ALLOWED_PLACE_IDS.has(place.id)) error(`${path}.id`, `unexpected prototype place ${place.id}`);
    if (place.destinationId !== data.destination?.id) error(`${path}.destinationId`, 'must match destination.id');
    if (typeof place.name !== 'string' || !place.name.trim()) error(`${path}.name`, 'must be a non-empty string');
    if (!Array.isArray(place.groupIds)) error(`${path}.groupIds`, 'must be an array');
    else place.groupIds.forEach((id) => {
      if (!groupsById.has(id)) error(`${path}.groupIds`, `unknown group ID ${id}`);
    });

    sourceRefsValid(place.sources, `${path}.sources`);
    if (!place.verification || !VALID_VERIFICATION_STATUSES.has(place.verification.status)) {
      error(`${path}.verification.status`, 'missing or invalid verification status');
    }
    if (place.verification && !place.verification.checkedOn) error(`${path}.verification.checkedOn`, 'is required');

    (Array.isArray(place.facts) ? place.facts : []).forEach((fact, factIndex) => {
      const factPath = `${path}.facts[${factIndex}]`;
      sourceRefsValid(fact?.sourceIds, `${factPath}.sourceIds`);
      if (!fact?.verification || !VALID_VERIFICATION_STATUSES.has(fact.verification.status)) {
        error(`${factPath}.verification.status`, 'missing or invalid verification status');
      }
      if (fact?.verification && !fact.verification.checkedOn) error(`${factPath}.verification.checkedOn`, 'is required');
    });

    const address = place.location?.address;
    if (address) sourceRefsValid(address.sourceIds, `${path}.location.address.sourceIds`);
    if (address?.verification && !VALID_VERIFICATION_STATUSES.has(address.verification.status)) {
      error(`${path}.location.address.verification.status`, 'invalid verification status');
    }

    const coordinates = place.location?.coordinates;
    if (coordinates) {
      const { latitude, longitude } = coordinates;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        error(`${path}.location.coordinates`, 'latitude and longitude must be finite numbers');
      } else if (latitude < VUNG_TAU_BOUNDS.minLat || latitude > VUNG_TAU_BOUNDS.maxLat || longitude < VUNG_TAU_BOUNDS.minLng || longitude > VUNG_TAU_BOUNDS.maxLng) {
        error(`${path}.location.coordinates`, 'outside configured Vung Tau bounds');
      }
      if (coordinates.verification?.status !== 'verified') {
        error(`${path}.location.coordinates.verification`, 'coordinates must be verified to be stored as usable coordinates');
      }
    }

    if (place.media !== undefined && !Array.isArray(place.media)) error(`${path}.media`, 'must be an array when present');
    (Array.isArray(place.media) ? place.media : []).forEach((image, imageIndex) => {
      const imagePath = `${path}.media[${imageIndex}]`;
      for (const key of ['author', 'sourceUrl', 'license', 'verification']) {
        if (!image?.[key]) error(`${imagePath}.${key}`, 'required for image provenance');
      }
      sourceRefsValid(image?.sourceIds, `${imagePath}.sourceIds`);
      if (image?.verification && !VALID_VERIFICATION_STATUSES.has(image.verification.status)) {
        error(`${imagePath}.verification.status`, 'invalid verification status');
      }
    });
  });

  for (const id of ALLOWED_PLACE_IDS) {
    if (!placeIds.has(id)) error('places', `missing expected prototype place ${id}`);
  }
  if (placeIds.size !== data.places.length) error('places', 'place list contains duplicate IDs');

  return errors;
}

function run() {
  const errors = validateData(VUNG_TAU_DATA);
  assert.deepEqual(errors, [], `Data validation failed:\n${errors.join('\n')}`);
  assert.equal(VUNG_TAU_DATA.places.length, 3, 'prototype must contain exactly three places');
  assert.equal(new Set(VUNG_TAU_DATA.places.map((place) => place.id)).size, VUNG_TAU_DATA.places.length, 'total place list must have unique IDs');

  // Missing optional information must remain harmless.
  const withoutOptionalFields = structuredClone(VUNG_TAU_DATA);
  delete withoutOptionalFields.places[0].location;
  delete withoutOptionalFields.places[0].media;
  delete withoutOptionalFields.places[0].practicalInfo;
  assert.deepEqual(validateData(withoutOptionalFields), [], 'missing optional fields should be accepted');

  // Invalid/absent coordinates must never create a Maps URL.
  assert.equal(buildGoogleMapsUrl(VUNG_TAU_DATA.places[0]), null);
  assert.equal(buildGoogleMapsUrl({ location: { coordinates: { latitude: '10.3', longitude: 107, verification: { status: 'verified' } } } }), null);
  const confirmedCoordinates = { location: { coordinates: { latitude: 10.35, longitude: 107.08, verification: { status: 'verified' } } } };
  assert.match(buildGoogleMapsUrl(confirmedCoordinates), /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=10\.35%2C107\.08$/);

  // Exercise negative cases for duplicate IDs, bad group references, coordinates and image attribution retention.
  const duplicate = structuredClone(VUNG_TAU_DATA);
  duplicate.places[1].id = duplicate.places[0].id;
  assert.ok(validateData(duplicate).some((message) => message.includes('duplicate place ID')));

  const wrongDestination = structuredClone(VUNG_TAU_DATA);
  wrongDestination.places[0].destinationId = 'da-lat';
  assert.ok(validateData(wrongDestination).some((message) => message.includes('must match destination.id')));

  const badGroup = structuredClone(VUNG_TAU_DATA);
  badGroup.places[0].groupIds.push('missing-group');
  assert.ok(validateData(badGroup).some((message) => message.includes('unknown group ID')));

  const badCoordinates = structuredClone(VUNG_TAU_DATA);
  badCoordinates.places[0].location.coordinates = { latitude: '10.3', longitude: 107, verification: { status: 'verified' } };
  assert.ok(validateData(badCoordinates).some((message) => message.includes('must be finite numbers')));

  const unverifiedCoordinates = structuredClone(VUNG_TAU_DATA);
  unverifiedCoordinates.places[0].location.coordinates = { latitude: 10.35, longitude: 107.08, verification: { status: 'partial' } };
  assert.ok(validateData(unverifiedCoordinates).some((message) => message.includes('coordinates must be verified')));

  const incompleteImage = structuredClone(VUNG_TAU_DATA);
  incompleteImage.places[0].media.push({ author: 'Example' });
  const imageErrors = validateData(incompleteImage);
  assert.ok(imageErrors.some((message) => message.includes('.sourceUrl: required for image provenance')));
  assert.ok(imageErrors.some((message) => message.includes('.license: required for image provenance')));

  console.log(`PASS: ${VUNG_TAU_DATA.places.length} prototype places; unique IDs, destination/group/source references, optional fields, coordinates/Maps and image provenance checks.`);
}

if (require.main === module) run();
module.exports = { validateData, run };
