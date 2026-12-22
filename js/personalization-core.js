/* Pure personalization ranking and local-only state helpers. No network or DOM access. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.DAO_VIET_PERSONALIZATION_CORE = factory(root);
}(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  var VERSION = 1;
  var STORAGE_KEY = 'dao-viet.personalization.v1';
  var HISTORY_VIEW_KEY = 'daoVietPersonalizationView';
  var HISTORY_SNAPSHOT_KEY = 'daoVietPersonalizationSnapshot';
  var HISTORY_RETURN_FOCUS_KEY = 'daoVietPersonalizationReturnFocus';
  var HISTORY_RETURN_VIEW_KEY = 'daoVietPersonalizationReturnView';
  var HISTORY_VIEWS = ['form', 'results', 'favorites'];
  var PLACE_FOCUS_TARGETS = ['image', 'title', 'details'];
  var HISTORY_FOCUS_TARGETS = PLACE_FOCUS_TARGETS.concat([
    'results-favorites', 'results-edit', 'form-favorites', 'form-submit', 'favorites-return', 'nav-favorites'
  ]);
  /* `vui-choi` thêm cùng Gói 02 (Hồ Mây Park) — nhóm vui chơi có vé, tách khỏi ẩm thực. */
  var INTEREST_IDS = ['thien-nhien', 'chup-anh', 'yen-tinh', 'phieu-luu', 'van-hoa', 'am-thuc', 'vui-choi'];
  var DEFAULT_REGIONS = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'];
  var idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var favoritePattern = /^([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)$/;
  var nameCollator = typeof Intl !== 'undefined' && Intl.Collator
    ? new Intl.Collator('vi', { sensitivity: 'base', numeric: true })
    : null;
  var sharedStorage = null;

  function validRegions(regionIds) {
    return Array.isArray(regionIds)
      ? regionIds.filter(function (id) { return typeof id === 'string' && idPattern.test(id); })
      : DEFAULT_REGIONS.slice();
  }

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
    var regions = validRegions(options.regionIds);
    var validRegionsList = ['all'].concat(regions);
    var placeKeys = Array.isArray(options.placeKeys) ? new Set(options.placeKeys) : null;
    var parsed = parseInput(input);
    var empty = { version: VERSION, selectedInterests: [], region: 'all', favorites: [] };
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.version !== VERSION) return empty;

    var selectedInterests = Array.isArray(parsed.selectedInterests)
      ? uniqueAllowed(parsed.selectedInterests, INTEREST_IDS)
      : [];
    var region = typeof parsed.region === 'string' && validRegionsList.indexOf(parsed.region) !== -1 ? parsed.region : 'all';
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

  function historySnapshot(state, regionIds) {
    var clean = sanitizeState({
      version: VERSION,
      selectedInterests: state && state.selectedInterests,
      region: state && state.region,
      favorites: []
    }, { regionIds: regionIds });
    return {
      version: VERSION,
      selectedInterests: INTEREST_IDS.filter(function (id) { return clean.selectedInterests.indexOf(id) !== -1; }),
      region: clean.region
    };
  }

  function sanitizeReturnFocus(rawFocus, regionIds) {
    if (!rawFocus || typeof rawFocus !== 'object' || Array.isArray(rawFocus) ||
        typeof rawFocus.target !== 'string' || HISTORY_FOCUS_TARGETS.indexOf(rawFocus.target) === -1) return null;
    if (PLACE_FOCUS_TARGETS.indexOf(rawFocus.target) === -1) return { target: rawFocus.target };
    if (typeof rawFocus.placeKey !== 'string') return null;
    var match = favoritePattern.exec(rawFocus.placeKey);
    if (!match || validRegions(regionIds).indexOf(match[1]) === -1) return null;
    return { placeKey: rawFocus.placeKey, target: rawFocus.target };
  }

  function makeHistoryEntry(previous, view, state, regionIds, returnView) {
    // Deliberately whitelist this page's history fields: never put form values,
    // favorites, place names, or arbitrary caller data into a history entry.
    var entry = {};
    entry[HISTORY_VIEW_KEY] = HISTORY_VIEWS.indexOf(view) !== -1 ? view : 'form';
    entry[HISTORY_SNAPSHOT_KEY] = historySnapshot(state, regionIds);
    if (returnView === 'form' || returnView === 'results') entry[HISTORY_RETURN_VIEW_KEY] = returnView;
    return entry;
  }

  function readHistoryEntry(entry, regionIds) {
    var source = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {};
    var view = HISTORY_VIEWS.indexOf(source[HISTORY_VIEW_KEY]) !== -1 ? source[HISTORY_VIEW_KEY] : 'form';
    var rawSnapshot = source[HISTORY_SNAPSHOT_KEY];
    var snapshot = rawSnapshot && typeof rawSnapshot === 'object' && !Array.isArray(rawSnapshot) && rawSnapshot.version === VERSION
      ? historySnapshot(rawSnapshot, regionIds)
      : null;
    return {
      view: view,
      snapshot: snapshot,
      returnView: source[HISTORY_RETURN_VIEW_KEY] === 'form' || source[HISTORY_RETURN_VIEW_KEY] === 'results' ? source[HISTORY_RETURN_VIEW_KEY] : null,
      returnFocus: sanitizeReturnFocus(source[HISTORY_RETURN_FOCUS_KEY], regionIds)
    };
  }

  function setHistoryReturnFocus(entry, focus, regionIds) {
    var source = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {};
    var next = {};
    var info = readHistoryEntry(source, regionIds);
    next[HISTORY_VIEW_KEY] = info.view;
    if (info.snapshot) next[HISTORY_SNAPSHOT_KEY] = info.snapshot;
    if (info.returnView) next[HISTORY_RETURN_VIEW_KEY] = info.returnView;
    var safeFocus = sanitizeReturnFocus(focus, regionIds);
    if (safeFocus) next[HISTORY_RETURN_FOCUS_KEY] = safeFocus;
    return next;
  }

  function clearHistoryReturnFocus(entry, regionIds) {
    var source = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {};
    var info = readHistoryEntry(source, regionIds);
    var next = {};
    next[HISTORY_VIEW_KEY] = info.view;
    if (info.snapshot) next[HISTORY_SNAPSHOT_KEY] = info.snapshot;
    if (info.returnView) next[HISTORY_RETURN_VIEW_KEY] = info.returnView;
    return next;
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

  /* Chia kết quả đã xếp hạng thành hai nhóm: khớp đủ mọi sở thích đã chọn (giao)
   * và khớp một phần (hợp). Không đổi thứ tự trong từng nhóm, không đổi quy tắc xếp hạng. */
  function groupByMatchTier(places, selectedInterests) {
    if (!Array.isArray(places)) return { full: [], partial: [], selectedCount: 0 };
    var selected = uniqueAllowed(Array.isArray(selectedInterests) ? selectedInterests : [], INTEREST_IDS);
    var selectedCount = selected.length;
    var full = [];
    var partial = [];
    places.forEach(function (place) {
      if (!place) return;
      var count = Number(place.matchedCount);
      if (!isFinite(count)) count = Array.isArray(place.matchedInterests) ? place.matchedInterests.length : 0;
      if (selectedCount > 0 && count >= selectedCount) full.push(place);
      else partial.push(place);
    });
    return { full: full, partial: partial, selectedCount: selectedCount };
  }

  function getSharedStorage() {
    if (!sharedStorage) {
      sharedStorage = createStorage(function () { return root && root.localStorage; });
    }
    return sharedStorage;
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
    HISTORY_VIEW_KEY: HISTORY_VIEW_KEY,
    HISTORY_SNAPSHOT_KEY: HISTORY_SNAPSHOT_KEY,
    HISTORY_RETURN_FOCUS_KEY: HISTORY_RETURN_FOCUS_KEY,
    HISTORY_RETURN_VIEW_KEY: HISTORY_RETURN_VIEW_KEY,
    HISTORY_FOCUS_TARGETS: HISTORY_FOCUS_TARGETS.slice(),
    INTEREST_IDS: INTEREST_IDS.slice(),
    sanitizeState: sanitizeState,
    serializeState: serializeState,
    historySnapshot: historySnapshot,
    makeHistoryEntry: makeHistoryEntry,
    readHistoryEntry: readHistoryEntry,
    setHistoryReturnFocus: setHistoryReturnFocus,
    clearHistoryReturnFocus: clearHistoryReturnFocus,
    rankPlaces: rankPlaces,
    groupByMatchTier: groupByMatchTier,
    createStorage: createStorage,
    getSharedStorage: getSharedStorage
  };
}));
