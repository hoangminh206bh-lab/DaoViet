/* Shared multi-select Trip Queue state (dao-viet.trip-queue.v1), strictly separate from Favorites and Trip Draft. */
(function registerTripQueue(root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DAO_VIET_TRIP_QUEUE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createTripQueue(root) {
  'use strict';

  var STORAGE_KEY = 'dao-viet.trip-queue.v1';
  var VALID_REGIONS = ['dalat', 'vung-tau', 'ha-giang', 'phan-thiet'];
  var REGION_NAMES = {
    dalat: 'Đà Lạt',
    'vung-tau': 'Vũng Tàu',
    'ha-giang': 'Hà Giang',
    'phan-thiet': 'Phan Thiết'
  };
  var DETAIL_TEMPLATES = {
    dalat: 'diadanh.html',
    'vung-tau': 'vung-tau-diem-den.html',
    'ha-giang': 'ha-giang-diem-den.html',
    'phan-thiet': 'phan-thiet-diem-den.html'
  };
  var KEY_RE = /^(dalat|vung-tau|ha-giang|phan-thiet):[a-z0-9-]+$/;

  var memoryState = { version: 1, items: [], meta: {} };
  var persistent = true;
  var toastTimer = null;
  var drawerOpen = false;
  var catalogCache = null;

  function lang() {
    return (typeof document !== 'undefined' && document.documentElement && document.documentElement.getAttribute('lang')) || 'vi';
  }

  function uiText(key, vars) {
    var l = lang();
    var dict = {
      addLabel: {
        vi: 'Thêm vào chuyến đi',
        en: 'Add to trip',
        'zh-Hans': '加入行程清单',
        ko: '여행 목록에 추가',
        ja: '旅リストに追加'
      },
      addedLabel: {
        vi: 'Đã chọn',
        en: 'Added',
        'zh-Hans': '已选入',
        ko: '선택됨',
        ja: '選択済み'
      },
      triggerLabel: {
        vi: 'Chuyến đi',
        en: 'Trip list',
        'zh-Hans': '行程清单',
        ko: '여행 목록',
        ja: '旅リスト'
      },
      drawerEyebrow: {
        vi: 'DANH SÁCH CHỌN TẠM',
        en: 'SELECTED PLACES',
        'zh-Hans': '已选目的地',
        ko: '선택한 장소',
        ja: '選択中のスポット'
      },
      drawerTitle: {
        vi: 'Danh sách chuyến đi',
        en: 'Trip selection',
        'zh-Hans': '我的行程清单',
        ko: '내 여행 목록',
        ja: '旅の選択リスト'
      },
      emptyMessage: {
        vi: 'Chưa có địa danh nào được chọn. Bấm “＋ Thêm vào chuyến đi” ở bất kỳ điểm nào bạn muốn ghép lịch.',
        en: 'No places selected yet. Tap “＋ Add to trip” on any spot you want to schedule.',
        'zh-Hans': '尚未选择地点。点击任意景点旁的“＋ 加入行程清单”即可暂存。',
        ko: '아직 선택한 장소가 없습니다. 일정에 넣을 장소에서 “＋ 여행 목록에 추가”를 눌러 주세요.',
        ja: 'まだスポットが選ばれていません。気になる場所の「＋ 旅リストに追加」を押してください。'
      },
      planAction: {
        vi: 'Lập lịch trình →',
        en: 'Plan itinerary →',
        'zh-Hans': '去排行程 →',
        ko: '일정 만들기 →',
        ja: '旅程を組む →'
      },
      continueAction: {
        vi: 'Tiếp tục khám phá',
        en: 'Keep exploring',
        'zh-Hans': '继续探索',
        ko: '계속 둘러보기',
        ja: '探索を続ける'
      },
      clearAction: {
        vi: 'Xoá tất cả',
        en: 'Clear all',
        'zh-Hans': '全部清空',
        ko: '모두 비우기',
        ja: 'すべてクリア'
      },
      viewList: {
        vi: 'Xem danh sách',
        en: 'View list',
        'zh-Hans': '查看清单',
        ko: '목록 보기',
        ja: 'リストを見る'
      },
      toastAdded: {
        vi: 'Đã thêm {name} vào danh sách chuyến đi ({count} điểm)',
        en: 'Added {name} to trip list ({count})',
        'zh-Hans': '已将 {name} 加入行程清单（共 {count} 个）',
        ko: '{name}을(를) 여행 목록에 추가했습니다 ({count}개)',
        ja: '{name}を旅リストに追加しました（計{count}件）'
      },
      toastRemoved: {
        vi: 'Đã bỏ {name} khỏi danh sách chuyến đi',
        en: 'Removed {name} from trip list',
        'zh-Hans': '已从行程清单移除 {name}',
        ko: '{name}을(를) 여행 목록에서 뺐습니다',
        ja: '{name}を旅リストから外しました'
      },
      closeDrawer: {
        vi: 'Đóng danh sách chuyến đi',
        en: 'Close trip list',
        'zh-Hans': '关闭行程清单',
        ko: '여행 목록 닫기',
        ja: '旅リストを閉じる'
      }
    };
    var table = dict[key] || {};
    var text = table[l] || table.vi || '';
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace('{' + k + '}', String(vars[k]));
      });
    }
    return text;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeKey(rawKey) {
    if (typeof rawKey !== 'string') return null;
    var trimmed = rawKey.trim();
    if (!KEY_RE.test(trimmed)) return null;
    return trimmed;
  }

  function splitKey(key) {
    var normalized = normalizeKey(key);
    if (!normalized) return null;
    var idx = normalized.indexOf(':');
    return { regionId: normalized.slice(0, idx), placeId: normalized.slice(idx + 1) };
  }

  function sanitizeState(raw) {
    var items = [];
    var seen = Object.create(null);
    var rawItems = raw && Array.isArray(raw.items) ? raw.items : [];
    rawItems.forEach(function (item) {
      var key = normalizeKey(item);
      if (key && !seen[key]) {
        seen[key] = true;
        items.push(key);
      }
    });
    var meta = Object.create(null);
    var rawMeta = raw && raw.meta && typeof raw.meta === 'object' && !Array.isArray(raw.meta) ? raw.meta : {};
    items.forEach(function (key) {
      var entry = rawMeta[key];
      if (!entry || typeof entry !== 'object') return;
      meta[key] = {
        name: typeof entry.name === 'string' ? entry.name.slice(0, 140) : '',
        regionId: typeof entry.regionId === 'string' ? entry.regionId : '',
        image: typeof entry.image === 'string' ? entry.image.slice(0, 260) : ''
      };
    });
    return { version: 1, items: items, meta: meta };
  }

  function readStorage() {
    try {
      var storage = root && root.localStorage;
      if (!storage) {
        persistent = false;
        return sanitizeState(memoryState);
      }
      var raw = storage.getItem(STORAGE_KEY);
      persistent = true;
      if (!raw) return sanitizeState(null);
      return sanitizeState(JSON.parse(raw));
    } catch (_) {
      persistent = false;
      return sanitizeState(memoryState);
    }
  }

  function writeStorage(next) {
    var clean = sanitizeState(next);
    memoryState = clean;
    try {
      var storage = root && root.localStorage;
      if (!storage) {
        persistent = false;
        return clean;
      }
      storage.setItem(STORAGE_KEY, JSON.stringify(clean));
      persistent = true;
    } catch (_) {
      persistent = false;
    }
    return clean;
  }

  function getCatalogIndex() {
    if (catalogCache) return catalogCache;
    var index = Object.create(null);
    if (typeof root !== 'undefined') {
      if (Array.isArray(root.DA_LAT_DETAILS)) {
        root.DA_LAT_DETAILS.forEach(function (place) {
          if (!place || !place.id) return;
          index['dalat:' + place.id] = {
            key: 'dalat:' + place.id,
            regionId: 'dalat',
            regionName: REGION_NAMES.dalat,
            id: place.id,
            name: place.name || place.id,
            image: place.image || ''
          };
        });
      }
      [
        ['vung-tau', root.DAO_VIET_VUNG_TAU && root.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA],
        ['ha-giang', root.DAO_VIET_HA_GIANG && root.DAO_VIET_HA_GIANG.HA_GIANG_DATA],
        ['phan-thiet', root.DAO_VIET_PHAN_THIET && root.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA]
      ].forEach(function (pair) {
        var regionId = pair[0];
        var data = pair[1];
        if (!data || !Array.isArray(data.places)) return;
        data.places.forEach(function (place) {
          if (!place || !place.id) return;
          var primary = Array.isArray(place.media) ? (place.media.find(function (m) { return m && m.role === 'primary'; }) || place.media[0]) : null;
          index[regionId + ':' + place.id] = {
            key: regionId + ':' + place.id,
            regionId: regionId,
            regionName: REGION_NAMES[regionId] || regionId,
            id: place.id,
            name: place.name || place.id,
            image: (primary && primary.file) || place.image || ''
          };
        });
      });
    }
    if (Object.keys(index).length > 0) catalogCache = index;
    return index;
  }

  function resolveUrl(relPath) {
    if (typeof document === 'undefined') return relPath;
    var rootMeta = document.querySelector('meta[name="dv-site-root"]');
    var baseUrl = rootMeta && rootMeta.content
      ? new URL(rootMeta.content, document.baseURI)
      : new URL('./', document.baseURI);
    return new URL(relPath, baseUrl).toString();
  }

  function detailUrlFor(key) {
    var parts = splitKey(key);
    if (!parts) return '#';
    var template = DETAIL_TEMPLATES[parts.regionId] || 'diadanh.html';
    return resolveUrl(template + '?id=' + encodeURIComponent(parts.placeId));
  }

  function resolveItemMeta(key, storedMeta) {
    var parts = splitKey(key);
    var catalog = getCatalogIndex();
    var fromCatalog = catalog[key];
    var fromSaved = storedMeta && storedMeta[key];
    var regionId = (fromCatalog && fromCatalog.regionId) || (fromSaved && fromSaved.regionId) || (parts && parts.regionId) || '';
    return {
      key: key,
      regionId: regionId,
      regionName: REGION_NAMES[regionId] || regionId,
      placeId: parts ? parts.placeId : '',
      name: (fromCatalog && fromCatalog.name) || (fromSaved && fromSaved.name) || (parts ? parts.placeId : key),
      image: (fromCatalog && fromCatalog.image) || (fromSaved && fromSaved.image) || '',
      detailUrl: detailUrlFor(key)
    };
  }

  function emitChange(keys) {
    if (typeof document === 'undefined') return;
    var detail = { keys: keys.slice(), count: keys.length, persistent: persistent };
    try {
      document.dispatchEvent(new root.CustomEvent('dv:trip-queue', { detail: detail }));
    } catch (_) {}
  }

  function getKeys() {
    return readStorage().items.slice();
  }

  function count() {
    return readStorage().items.length;
  }

  function has(rawKey) {
    var key = normalizeKey(rawKey);
    if (!key) return false;
    return readStorage().items.indexOf(key) !== -1;
  }

  function add(rawKey, metaInfo) {
    var key = normalizeKey(rawKey);
    if (!key) return { ok: false, added: false, keys: getKeys() };
    var state = readStorage();
    var added = state.items.indexOf(key) === -1;
    if (added) state.items.push(key);
    var catalogItem = getCatalogIndex()[key];
    var info = metaInfo || {};
    var parts = splitKey(key);
    state.meta[key] = {
      name: info.name || (catalogItem && catalogItem.name) || (state.meta[key] && state.meta[key].name) || (parts && parts.placeId) || key,
      regionId: (parts && parts.regionId) || '',
      image: info.image || (catalogItem && catalogItem.image) || (state.meta[key] && state.meta[key].image) || ''
    };
    var saved = writeStorage(state);
    refresh();
    emitChange(saved.items);
    return { ok: true, added: added, keys: saved.items.slice() };
  }

  function remove(rawKey) {
    var key = normalizeKey(rawKey);
    if (!key) return { ok: false, removed: false, keys: getKeys() };
    var state = readStorage();
    var before = state.items.length;
    state.items = state.items.filter(function (item) { return item !== key; });
    delete state.meta[key];
    var removed = state.items.length < before;
    var saved = writeStorage(state);
    refresh();
    emitChange(saved.items);
    return { ok: true, removed: removed, keys: saved.items.slice() };
  }

  function toggle(rawKey, metaInfo) {
    var key = normalizeKey(rawKey);
    if (!key) return null;
    if (has(key)) {
      var resRemove = remove(key);
      return { ok: resRemove.ok, active: false, keys: resRemove.keys };
    }
    var resAdd = add(key, metaInfo);
    return { ok: resAdd.ok, active: true, keys: resAdd.keys };
  }

  function clear() {
    var saved = writeStorage({ version: 1, items: [], meta: {} });
    refresh();
    emitChange(saved.items);
    return saved.items.slice();
  }

  function keyFromElement(el) {
    if (!el || typeof el.getAttribute !== 'function') return null;
    var explicit = el.getAttribute('data-trip-key');
    if (explicit) return normalizeKey(explicit);
    var region = el.getAttribute('data-trip-region');
    var placeId = el.getAttribute('data-trip-place-id');
    if (region && placeId) return normalizeKey(region + ':' + placeId);
    return null;
  }

  function buttonLabel(active) {
    return active ? ('✓ ' + uiText('addedLabel')) : ('＋ ' + uiText('addLabel'));
  }

  function buttonMarkup(place, className) {
    if (!place) return '';
    var regionId = place.regionId || '';
    var placeId = place.placeId || place.id || '';
    var key = normalizeKey(regionId + ':' + placeId);
    if (!key) return '';
    var active = has(key);
    var name = place.name || placeId;
    var image = place.image || '';
    var extraClass = className ? ' ' + escapeHtml(className) : '';
    return '<button type="button" class="dv-trip-add' + extraClass + (active ? ' is-queued' : '')
      + '" data-dv-trip-add="" data-trip-region="' + escapeHtml(regionId)
      + '" data-trip-place-id="' + escapeHtml(placeId)
      + '" data-trip-name="' + escapeHtml(name)
      + (image ? '" data-trip-image="' + escapeHtml(image) : '')
      + '" aria-pressed="' + (active ? 'true' : 'false')
      + '" aria-label="' + escapeHtml(uiText('addLabel') + ': ' + name) + '">'
      + escapeHtml(buttonLabel(active)) + '</button>';
  }

  function createButton(place, className) {
    if (typeof document === 'undefined' || !place) return null;
    var regionId = place.regionId || '';
    var placeId = place.placeId || place.id || '';
    var key = normalizeKey(regionId + ':' + placeId);
    if (!key) return null;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'dv-trip-add' + (className ? ' ' + className : '');
    button.setAttribute('data-dv-trip-add', '');
    button.setAttribute('data-trip-region', regionId);
    button.setAttribute('data-trip-place-id', placeId);
    button.setAttribute('data-trip-name', place.name || placeId);
    if (place.image) button.setAttribute('data-trip-image', place.image);
    syncButton(button, has(key));
    return button;
  }

  function syncButton(button, active) {
    if (!button) return;
    button.disabled = false;
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (button.classList && typeof button.classList.toggle === 'function') {
      button.classList.toggle('is-queued', active);
    }
    button.textContent = buttonLabel(active);
    var name = button.getAttribute('data-trip-name') || '';
    if (name) {
      button.setAttribute('aria-label', (active ? uiText('addedLabel') : uiText('addLabel')) + ': ' + name);
    }
  }

  function showToast(message, allowAction) {
    if (typeof document === 'undefined' || !document.body) return;
    var toast = document.getElementById('dv-trip-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'dv-trip-toast';
      toast.className = 'dv-trip-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.replaceChildren();
    var textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(textSpan);
    if (allowAction) {
      var viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'dv-trip-toast__btn';
      viewBtn.textContent = uiText('viewList');
      viewBtn.addEventListener('click', function () {
        toast.classList.remove('is-visible');
        openDrawer();
      });
      toast.appendChild(viewBtn);
    }
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3400);
  }

  function ensureTrigger() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (document.getElementById('trip-planner')) return null;
    var existing = document.getElementById('dv-trip-trigger');
    if (existing) return existing;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'dv-trip-trigger';
    btn.className = 'dv-trip-trigger';
    btn.setAttribute('data-dv-trip-trigger', '');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'dv-trip-queue-drawer');
    btn.innerHTML = '<span class="dv-trip-trigger__label">' + escapeHtml(uiText('triggerLabel'))
      + '</span><span class="dv-trip-trigger__count" data-dv-trip-count>0</span>';

    var headerSlot = document.querySelector('[data-dv-trip-trigger-slot]')
      || document.querySelector('.bar-actions')
      || document.querySelector('.vt-crumb-tools')
      || document.querySelector('.dv-detail-top-actions')
      || document.querySelector('.dv-tour-top-actions')
      || document.querySelector('.lw-topbar > .lw-top-actions');

    if (headerSlot) {
      var menuToggle = headerSlot.querySelector('#mobile-menu-toggle');
      if (menuToggle && menuToggle.parentNode === headerSlot) {
        headerSlot.insertBefore(btn, menuToggle);
      } else {
        headerSlot.appendChild(btn);
      }
    } else {
      btn.classList.add('dv-trip-trigger--float');
      document.body.appendChild(btn);
    }
    return btn;
  }

  function ensureDrawer() {
    if (typeof document === 'undefined' || !document.body) return null;
    var drawer = document.getElementById('dv-trip-queue-drawer');
    var backdrop = document.getElementById('dv-trip-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'dv-trip-backdrop';
      backdrop.className = 'dv-trip-backdrop';
      backdrop.hidden = true;
      backdrop.addEventListener('click', closeDrawer);
      document.body.appendChild(backdrop);
    }
    if (!drawer) {
      drawer = document.createElement('aside');
      drawer.id = 'dv-trip-queue-drawer';
      drawer.className = 'dv-trip-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-labelledby', 'dv-trip-drawer-title');
      drawer.hidden = true;
      drawer.innerHTML = ''
        + '<div class="dv-trip-drawer__head">'
        + '  <div><p class="dv-trip-drawer__eyebrow" data-dv-q="eyebrow"></p><h2 class="dv-trip-drawer__title" id="dv-trip-drawer-title" data-dv-q="title"></h2></div>'
        + '  <button type="button" class="dv-trip-drawer__close" data-dv-q-close aria-label="">×</button>'
        + '</div>'
        + '<div class="dv-trip-drawer__body" data-dv-q="body"></div>'
        + '<div class="dv-trip-drawer__foot">'
        + '  <a class="dv-trip-drawer__btn dv-trip-drawer__btn--primary" data-dv-q="plan" href="lap-ke-hoach.html"></a>'
        + '  <div class="dv-trip-drawer__foot-row">'
        + '    <button type="button" class="dv-trip-drawer__btn" data-dv-q-continue></button>'
        + '    <button type="button" class="dv-trip-drawer__btn dv-trip-drawer__btn--quiet" data-dv-q-clear></button>'
        + '  </div>'
        + '</div>';
      drawer.querySelector('[data-dv-q-close]').addEventListener('click', closeDrawer);
      drawer.querySelector('[data-dv-q-continue]').addEventListener('click', closeDrawer);
      drawer.querySelector('[data-dv-q-clear]').addEventListener('click', function () {
        clear();
      });
      document.body.appendChild(drawer);
    }
    return drawer;
  }

  function renderDrawerContents() {
    var drawer = document.getElementById('dv-trip-queue-drawer');
    if (!drawer) return;
    var state = readStorage();
    drawer.querySelector('[data-dv-q="eyebrow"]').textContent = uiText('drawerEyebrow');
    drawer.querySelector('[data-dv-q="title"]').textContent = uiText('drawerTitle') + ' (' + state.items.length + ')';
    drawer.querySelector('[data-dv-q-close]').setAttribute('aria-label', uiText('closeDrawer'));
    var planLink = drawer.querySelector('[data-dv-q="plan"]');
    planLink.textContent = uiText('planAction');
    planLink.href = resolveUrl('lap-ke-hoach.html');
    drawer.querySelector('[data-dv-q-continue]').textContent = uiText('continueAction');
    var clearBtn = drawer.querySelector('[data-dv-q-clear]');
    clearBtn.textContent = uiText('clearAction');
    clearBtn.disabled = state.items.length === 0;

    var body = drawer.querySelector('[data-dv-q="body"]');
    body.replaceChildren();
    if (!state.items.length) {
      var empty = document.createElement('p');
      empty.className = 'dv-trip-drawer__empty';
      empty.textContent = uiText('emptyMessage');
      body.appendChild(empty);
      return;
    }

    var list = document.createElement('ul');
    list.className = 'dv-trip-drawer__list';
    state.items.forEach(function (key) {
      var meta = resolveItemMeta(key, state.meta);
      var li = document.createElement('li');
      li.className = 'dv-trip-drawer__item';

      if (meta.image) {
        var img = document.createElement('img');
        img.className = 'dv-trip-drawer__thumb';
        img.src = resolveUrl(meta.image);
        img.alt = meta.name;
        img.loading = 'lazy';
        li.appendChild(img);
      } else {
        var placeholder = document.createElement('div');
        placeholder.className = 'dv-trip-drawer__thumb';
        placeholder.setAttribute('aria-hidden', 'true');
        li.appendChild(placeholder);
      }

      var metaBox = document.createElement('div');
      metaBox.className = 'dv-trip-drawer__meta';
      var link = document.createElement('a');
      link.className = 'dv-trip-drawer__name';
      link.href = meta.detailUrl;
      link.textContent = meta.name;
      var region = document.createElement('span');
      region.className = 'dv-trip-drawer__region';
      region.textContent = meta.regionName;
      metaBox.appendChild(link);
      metaBox.appendChild(region);
      li.appendChild(metaBox);

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'dv-trip-drawer__remove';
      removeBtn.setAttribute('aria-label', 'Bỏ ' + meta.name);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', function () {
        remove(key);
      });
      li.appendChild(removeBtn);
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function openDrawer() {
    var drawer = ensureDrawer();
    var backdrop = document.getElementById('dv-trip-backdrop');
    if (!drawer || !backdrop) return;
    drawerOpen = true;
    renderDrawerContents();
    backdrop.hidden = false;
    drawer.hidden = false;
    var trigger = document.getElementById('dv-trip-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    var closeBtn = drawer.querySelector('[data-dv-q-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    var drawer = document.getElementById('dv-trip-queue-drawer');
    var backdrop = document.getElementById('dv-trip-backdrop');
    drawerOpen = false;
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    var trigger = document.getElementById('dv-trip-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function toggleDrawer() {
    if (drawerOpen) closeDrawer();
    else openDrawer();
  }

  function refresh(scope) {
    if (typeof document === 'undefined') return;
    var state = readStorage();
    var set = Object.create(null);
    state.items.forEach(function (k) { set[k] = true; });
    var target = scope && typeof scope.querySelectorAll === 'function' ? scope : document;
    var buttons = target.querySelectorAll('[data-dv-trip-add]');
    for (var i = 0; i < buttons.length; i += 1) {
      var k = keyFromElement(buttons[i]);
      if (k) syncButton(buttons[i], Boolean(set[k]));
    }
    var trigger = document.getElementById('dv-trip-trigger');
    if (trigger) {
      var labelNode = trigger.querySelector('.dv-trip-trigger__label');
      var countNode = trigger.querySelector('[data-dv-trip-count]');
      if (labelNode) labelNode.textContent = uiText('triggerLabel');
      if (countNode) countNode.textContent = String(state.items.length);
      if (trigger.classList) trigger.classList.toggle('is-empty', state.items.length === 0);
    }
    if (drawerOpen) renderDrawerContents();
  }

  function handleDocumentClick(event) {
    var target = event && event.target;
    if (!target || typeof target.closest !== 'function') return;

    var trigger = target.closest('[data-dv-trip-trigger]');
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      toggleDrawer();
      return;
    }

    var btn = target.closest('[data-dv-trip-add]');
    if (!btn || btn.disabled) return;
    event.preventDefault();
    event.stopPropagation();

    var key = keyFromElement(btn);
    if (!key) return;
    var name = btn.getAttribute('data-trip-name') || key;
    var image = btn.getAttribute('data-trip-image') || '';
    var result = toggle(key, { name: name, image: image });
    if (!result) return;
    var meta = resolveItemMeta(key, readStorage().meta);
    if (result.active) {
      var msg = uiText('toastAdded', { name: meta.name || name, count: result.keys.length });
      if (!persistent) msg += ' (tạm trong trang)';
      showToast(msg, true);
    } else {
      showToast(uiText('toastRemoved', { name: meta.name || name }), false);
    }
  }

  function bindGlobalEvents() {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawerOpen) closeDrawer();
    });
    document.addEventListener('dv:language', function () {
      refresh();
    });
    if (typeof root !== 'undefined' && typeof root.addEventListener === 'function') {
      root.addEventListener('storage', function (event) {
        if (!event || !event.key || event.key === STORAGE_KEY) refresh();
      });
      root.addEventListener('pageshow', function () {
        refresh();
      });
    }
    function initDom() {
      ensureTrigger();
      refresh();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initDom);
    } else {
      initDom();
    }
  }

  bindGlobalEvents();

  return {
    STORAGE_KEY: STORAGE_KEY,
    VALID_REGIONS: VALID_REGIONS,
    isPersistent: function () { return persistent; },
    normalizeKey: normalizeKey,
    getKeys: getKeys,
    count: count,
    has: has,
    add: add,
    remove: remove,
    toggle: toggle,
    clear: clear,
    buttonMarkup: buttonMarkup,
    createButton: createButton,
    refresh: refresh,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toggleDrawer: toggleDrawer
  };
});
