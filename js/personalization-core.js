/* Pure personalization ranking and local-only state helpers. No network or DOM access. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DAO_VIET_PERSONALIZATION_CORE = factory();
}(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var VERSION = 1;
  var STORAGE_KEY = 'dao-viet.personalization.v1';
  var INTEREST_IDS = ['thien-nhien', 'chup-anh', 'yen-tinh', 'phieu-luu', 'van-hoa', 'am-thuc'];
  var DEFAULT_REGIONS = ['dalat', 'vung-tau'];
  var idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var favoritePattern = /^([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)$/;
  var nameCollator = typeof Intl !== 'undefined' && Intl.Collator
    ? new Intl.Collator('vi', { sensitivity: 'base', numeric: true })
    : null;

  function uniqueAllowed(values, allowed) {
    var seen = Object.create(null);
    return values.filter(function (value) {
      if (typeof value !== 'string' || allowed.indexOf(value) === -1 || seen[value]) return false;
      seen[value] = true;
      return true;
    });
  }

  function parseInput(input) {
    if (typeof input === 'string') {
      try { return JSON.parse(input); } catch (error) { return null; }
    }
    return input;
  }

  function sanitizeState(input, options) {
    options = options || {};
    var regions = Array.isArray(options.regionIds) ? options.regionIds.filter(function (id) { return typeof id === 'string' && idPattern.test(id); }) : DEFAULT_REGIONS;
    var validRegions = ['all'].concat(regions);
    var placeKeys = Array.isArray(options.placeKeys) ? new Set(options.placeKeys) : null;
    var parsed = parseInput(input);
    var empty = { version: VERSION, selectedInterests: [], region: 'all', favorites: [] };
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.version !== VERSION) return empty;

    var selectedInterests = Array.isArray(parsed.selectedInterests)
      ? uniqueAllowed(parsed.selectedInterests, INTEREST_IDS)
      : [];
    var region = typeof parsed.region === 'string' && validRegions.indexOf(parsed.region) !== -1 ? parsed.region : 'all';
    var favorites = [];
    var seen = Object.create(null);
    if (Array.isArray(parsed.favorites)) {
      parsed.favorites.forEach(function (key) {
        if (typeof key !== 'string') return;
        var match = favoritePattern.exec(key);
        if (!match || regions.indexOf(match[1]) === -1 || seen[key]) return;
        if (placeKeys && !placeKeys.has(key)) return;
        seen[key] = true;
        favorites.push(key);
      });
    }
    return { version: VERSION, selectedInterests: selectedInterests, region: region, favorites: favorites };
  }

  function serializeState(state, options) {
    return JSON.stringify(sanitizeState(state, options));
  }

  function compareNames(left, right) {
    if (nameCollator) {
      var collated = nameCollator.compare(left.name || '', right.name || '');
      if (collated) return collated;
    } else {
      var localeResult = String(left.name || '').localeCompare(String(right.name || ''), 'vi', { sensitivity: 'base', numeric: true });
      if (localeResult) return localeResult;
    }
    var regionCompare = String(left.regionId || '').localeCompare(String(right.regionId || ''));
    if (regionCompare) return regionCompare;
    return String(left.id || '').localeCompare(String(right.id || ''));
  }

  function rankPlaces(places, selectedInterests, regionId) {
    if (!Array.isArray(places)) return [];
    var selected = uniqueAllowed(Array.isArray(selectedInterests) ? selectedInterests : [], INTEREST_IDS);
    if (!selected.length) return [];
    var selectedSet = new Set(selected);
    return places.reduce(function (results, place) {
      if (!place || (regionId && regionId !== 'all' && place.regionId !== regionId)) return results;
      var placeInterests = Array.isArray(place.interests) ? place.interests : [];
      var matched = INTEREST_IDS.filter(function (id) { return selectedSet.has(id) && placeInterests.indexOf(id) !== -1; });
      if (matched.length) results.push(Object.assign({}, place, { matchedInterests: matched, matchedCount: matched.length }));
      return results;
    }, []).sort(function (left, right) {
      if (left.matchedCount !== right.matchedCount) return right.matchedCount - left.matchedCount;
      return compareNames(left, right);
    });
  }

  function createStorage(storageAccessor) {
    var memory = { key: '', value: null, hasValue: false };
    var persistent = true;

    function read(key) {
      if (memory.hasValue && memory.key === key) return memory.value;
      try {
        var storage = storageAccessor();
        if (!storage || typeof storage.getItem !== 'function') throw new Error('Storage unavailable');
        persistent = true;
        return storage.getItem(key);
      } catch (error) {
        persistent = false;
        return null;
      }
    }

    function write(key, value) {
      try {
        var storage = storageAccessor();
        if (!storage || typeof storage.setItem !== 'function') throw new Error('Storage unavailable');
        storage.setItem(key, value);
        memory = { key: '', value: null, hasValue: false };
        persistent = true;
        return true;
      } catch (error) {
        memory = { key: key, value: value, hasValue: true };
        persistent = false;
        return false;
      }
    }

    function remove(key) {
      try {
        var storage = storageAccessor();
        if (!storage || typeof storage.removeItem !== 'function') throw new Error('Storage unavailable');
        storage.removeItem(key);
        memory = { key: '', value: null, hasValue: false };
        persistent = true;
        return true;
      } catch (error) {
        // Ignore any stale persistent value in this page session if removal is blocked.
        memory = { key: key, value: null, hasValue: true };
        persistent = false;
        return false;
      }
    }

    return {
      read: read,
      write: write,
      remove: remove,
      isPersistent: function () { return persistent; }
    };
  }

  return {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    INTEREST_IDS: INTEREST_IDS.slice(),
    sanitizeState: sanitizeState,
    serializeState: serializeState,
    rankPlaces: rankPlaces,
    createStorage: createStorage
  };
}));
