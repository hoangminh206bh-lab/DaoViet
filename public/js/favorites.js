/* Shared local-only favorites controls for homepage, overviews, and detail pages. */
(function () {
  'use strict';

  var core = window.DAO_VIET_PERSONALIZATION_CORE;
  if (!core) return;

  var REGION_IDS = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'];
  var OPTIONS = { regionIds: REGION_IDS };
  var store = core.getSharedStorage();
  var REGION_NAMES = { dalat: 'Đà Lạt', 'vung-tau': 'Vũng Tàu', 'ha-giang': 'Hà Giang', 'phan-thiet': 'Phan Thiết' };
  var BUTTON_SELECTOR = '[data-dv-favorite]';
  var KEY_PATTERN = /^([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)$/;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function safeClasses(value) {
    return String(value || '').split(/\s+/).filter(function (name) { return /^[A-Za-z0-9_-]+$/.test(name); }).join(' ');
  }

  function makeKey(regionId, placeId) {
    if (typeof regionId !== 'string' || typeof placeId !== 'string') return '';
    var key = regionId + ':' + placeId;
    var match = KEY_PATTERN.exec(key);
    return match && REGION_IDS.indexOf(match[1]) !== -1 ? key : '';
  }

  function regionName(regionId) {
    return REGION_NAMES[regionId] || regionId;
  }

  function readState() {
    return core.sanitizeState(store.read(core.STORAGE_KEY), OPTIONS);
  }

  function emitChange(detail) {
    document.dispatchEvent(new CustomEvent('dao-viet:favorites-change', { detail: detail }));
  }

  function ensureStatusRegion() {
    var status = document.getElementById('dv-favorite-status');
    if (status) return status;
    var parent = document.body || document.documentElement;
    if (!parent) return null;
    status = document.createElement('p');
    status.id = 'dv-favorite-status';
    status.className = 'dv-visually-hidden';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    parent.appendChild(status);
    return status;
  }

  function announce(message) {
    var status = ensureStatusRegion();
    if (status) status.textContent = message;
  }

  function buttonDetails(button) {
    var data = button && button.dataset ? button.dataset : {};
    return {
      regionId: data.favoriteRegion || '',
      placeId: data.favoritePlaceId || '',
      name: data.favoriteName || 'địa danh',
      key: makeKey(data.favoriteRegion || '', data.favoritePlaceId || '')
    };
  }

  function updateButton(button, state) {
    var place = buttonDetails(button);
    if (!place.key) {
      button.disabled = true;
      button.setAttribute('aria-pressed', 'false');
      button.textContent = '♡ Yêu thích';
      return;
    }
    var saved = state.favorites.indexOf(place.key) !== -1;
    button.disabled = false;
    button.setAttribute('aria-pressed', saved ? 'true' : 'false');
    button.setAttribute('aria-label', (saved ? 'Bỏ lưu yêu thích: ' : 'Lưu yêu thích: ') + place.name + ' · ' + regionName(place.regionId));
    button.title = saved ? 'Bấm để bỏ lưu địa danh này' : 'Bấm để lưu địa danh này';
    button.textContent = saved ? '♥ Đã lưu' : '♡ Yêu thích';
  }

  function refresh(state) {
    state = state || readState();
    Array.prototype.forEach.call(document.querySelectorAll(BUTTON_SELECTOR), function (button) {
      updateButton(button, state);
    });
    return state;
  }

  function createButton(place, extraClass) {
    place = place || {};
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'dv-favorite-button' + (safeClasses(extraClass) ? ' ' + safeClasses(extraClass) : '');
    button.setAttribute('data-dv-favorite', '');
    button.dataset.favoriteRegion = place.regionId || '';
    button.dataset.favoritePlaceId = place.placeId || place.id || '';
    button.dataset.favoriteName = place.name || '';
    updateButton(button, readState());
    return button;
  }

  function buttonMarkup(place, extraClass) {
    place = place || {};
    var regionId = place.regionId || '';
    var placeId = place.placeId || place.id || '';
    var key = makeKey(regionId, placeId);
    var className = 'dv-favorite-button' + (safeClasses(extraClass) ? ' ' + safeClasses(extraClass) : '');
    var label = place.name || 'địa danh';
    if (!key) return '<button type="button" class="' + className + '" disabled>♡ Yêu thích</button>';
    return '<button type="button" class="' + className + '" data-dv-favorite="" data-favorite-region="' + escapeHtml(regionId) +
      '" data-favorite-place-id="' + escapeHtml(placeId) + '" data-favorite-name="' + escapeHtml(label) +
      '" aria-pressed="false" aria-label="Lưu yêu thích: ' + escapeHtml(label) + ' · ' + escapeHtml(regionName(regionId)) + '">♡ Yêu thích</button>';
  }

  function toggle(key, control) {
    var match = typeof key === 'string' ? KEY_PATTERN.exec(key) : null;
    if (!match || REGION_IDS.indexOf(match[1]) === -1) return null;
    var state = readState();
    var index = state.favorites.indexOf(key);
    var saved = index === -1;
    if (saved) state.favorites.push(key);
    else state.favorites.splice(index, 1);
    state = core.sanitizeState(state, OPTIONS);
    store.write(core.STORAGE_KEY, core.serializeState(state, OPTIONS));
    var persistent = store.isPersistent();
    refresh(state);
    var placeName = control && buttonDetails(control).name || 'địa danh';
    var action = saved ? 'Đã lưu ' + placeName + ' vào Danh sách yêu thích.' : 'Đã bỏ lưu ' + placeName + '.';
    if (!persistent) action += ' Trình duyệt đang chặn lưu trữ; thay đổi chỉ được giữ tạm trong trang này.';
    announce(action);
    emitChange({ state: state, key: key, saved: saved, persistent: persistent, control: control || null });
    return saved;
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = target && typeof target.closest === 'function' ? target.closest(BUTTON_SELECTOR) : null;
    if (!button) return;
    if (typeof button.closest === 'function' && button.closest('a')) return;
    event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    var place = buttonDetails(button);
    if (place.key) toggle(place.key, button);
  });

  function syncFromStorage() {
    var state = refresh(readState());
    emitChange({ state: state, key: null, saved: null, persistent: store.isPersistent(), external: true, control: null });
  }

  window.addEventListener('storage', function (event) {
    if (event && event.key && event.key !== core.STORAGE_KEY) return;
    syncFromStorage();
  });
  window.addEventListener('pageshow', function (event) {
    // A page restored from the back-forward cache may have missed storage changes
    // made in the destination page while it was suspended.
    if (event && event.persisted) syncFromStorage();
  });

  window.DAO_VIET_FAVORITES = {
    createButton: createButton,
    buttonMarkup: buttonMarkup,
    getState: readState,
    refresh: refresh,
    toggle: toggle,
    isPersistent: function () { return store.isPersistent(); }
  };
  refresh();
}());
