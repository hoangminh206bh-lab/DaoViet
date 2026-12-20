/* Dạo Việt — bản đồ ảnh Vũng Tàu.
 *
 * Một khung ảnh thật, ba góc nhìn, tám địa danh luôn chọn được từ danh sách.
 * Chỉ những địa danh đã đối chiếu trên ảnh mới có ghim; ba địa danh còn lại
 * hiện trong danh sách với ghi chú "chưa định vị trên ảnh" — không suy đoán.
 * Chuyển cảnh do js/spatial-transition.js đảm nhận; ở đây chỉ chuẩn bị trạng thái.
 */
(function () {
  'use strict';

  var scenes = Array.isArray(window.DAO_VIET_PHOTO_SCENES) ? window.DAO_VIET_PHOTO_SCENES : [];
  var unplaced = window.DAO_VIET_PHOTO_UNPLACED || {};
  var module = window.DAO_VIET_VUNG_TAU;
  var data = module && module.VUNG_TAU_DATA;
  var host = document.getElementById('photo-map');
  if (!scenes.length || !data || !host) return;

  var places = Array.isArray(data.places) ? data.places : [];
  var groups = Array.isArray(data.groups) ? data.groups : [];
  if (!places.length) return;

  var stage = host.querySelector('.pmap-stage');
  var plane = host.querySelector('.pmap-plane');
  var photo = host.querySelector('.pmap-photo');
  var pinsHost = host.querySelector('.pmap-pins');
  var creditHost = host.querySelector('.pmap-credit');
  var viewHost = document.querySelector('.pmap-views');
  var filtersHost = host.querySelector('.pmap-filters');
  var listHost = host.querySelector('.pmap-list');
  var panelHost = host.querySelector('.pmap-panel');
  var stateParams = new URLSearchParams(location.search);

  var sceneIndex = 0;
  var activeId = null;
  var activeGroup = 'all';
  var pinNodes = new Map();
  var listNodes = new Map();
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function placeById(id) { return places.find(function (p) { return p.id === id; }) || null; }
  function sceneOf(placeId) {
    if (!placeId) return null;
    return scenes.find(function (scene) { return scene.points && Object.prototype.hasOwnProperty.call(scene.points, placeId); }) || null;
  }
  function pointOf(scene, placeId) {
    if (!scene || !scene.points) return null;
    var point = scene.points[placeId];
    if (!point || !isFinite(point.x) || !isFinite(point.y)) return null;
    if (point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1) return null;
    return point;
  }
  function groupNames(place) {
    return (place.groupIds || []).map(function (id) {
      var group = groups.find(function (g) { return g.id === id; });
      return group ? group.name : '';
    }).filter(Boolean);
  }
  function primaryMedia(place) {
    var media = Array.isArray(place.media) ? place.media : [];
    return media.find(function (item) { return item.rightsStatus === 'approved' && item.file; }) || media[0] || null;
  }
  function leadOf(place) {
    var text = (place.content && place.content.introduction) || '';
    var stop = text.indexOf('. ');
    return stop > 80 ? text.slice(0, stop + 1) : text;
  }
  function detailHref(place) { return 'dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html'; }
  function plannerHref(place) { return 'lap-ke-hoach.html?add=vung-tau%3A' + encodeURIComponent(place.id); }

  /* ---------- hình học khung ảnh ---------- */
  function geometry() {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    var iw = photo.naturalWidth || 16;
    var ih = photo.naturalHeight || 9;
    if (!sw || !sh) return { sw: 0, sh: 0, pw: 0, ph: 0, ox: 0, oy: 0 };
    var scale = Math.max(sw / iw, sh / ih);
    var pw = iw * scale;
    var ph = ih * scale;
    return { sw: sw, sh: sh, pw: pw, ph: ph, ox: (sw - pw) / 2, oy: (sh - ph) / 2 };
  }

  function layoutPlane() {
    var g = geometry();
    if (!g.pw) return;
    plane.style.width = g.pw + 'px';
    plane.style.height = g.ph + 'px';
    plane.style.left = g.ox + 'px';
    plane.style.top = g.oy + 'px';
  }

  /* Camera: đưa điểm đã chọn về giữa khung, có giới hạn để ảnh luôn phủ kín. */
  function applyCamera(point, opts) {
    var immediate = opts && opts.immediate;
    var g = geometry();
    if (!g.pw) return;
    var small = g.sw < 620;
    var zoom = point ? (small ? 1.42 : 2.05) : 1;
    var tx = 0;
    var ty = 0;
    if (point) {
      var px = point.x * g.pw;
      var py = point.y * g.ph;
      tx = g.ox + g.sw / 2 - px * zoom;
      ty = g.oy + g.sh / 2 - py * zoom;
      var minX = g.sw - g.pw * zoom + g.ox;
      var minY = g.sh - g.ph * zoom + g.oy;
      tx = Math.min(0, Math.max(minX, tx));
      ty = Math.min(0, Math.max(minY, ty));
    }
    if (immediate || motion.matches) plane.classList.add('no-transition');
    plane.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + zoom + ')';
    plane.style.setProperty('--pin-scale', (1 / zoom).toFixed(4));
    stage.dataset.focus = point ? 'on' : 'off';
    updatePinEdges(point, zoom, tx, ty, g);
    if (immediate || motion.matches) {
      void plane.offsetWidth;
      plane.classList.remove('no-transition');
    }
  }

  /* Ghim sát mép trên thì đưa nhãn xuống dưới để không bị cắt. */
  function updatePinEdges(point, zoom, tx, ty, g) {
    if (!point) {
      pinNodes.forEach(function (node) { node.classList.remove('is-low'); });
      return;
    }
    var screenY = g.oy + ty + point.y * g.ph * zoom;
    pinNodes.forEach(function (node) {
      node.classList.toggle('is-low', screenY < 56);
    });
  }

  /* ---------- dựng giao diện ---------- */
  function renderScene(index, opts) {
    var scene = scenes[index];
    if (!scene) return;
    sceneIndex = index;
    photo.src = scene.src;
    photo.width = scene.width;
    photo.height = scene.height;
    photo.alt = scene.alt || '';
    plane.classList.toggle('is-portrait-source', scene.height > scene.width);
    viewHost.querySelectorAll('.pmap-view').forEach(function (button) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.scene) === index));
    });
    creditHost.innerHTML = 'Ảnh: ' + escapeHtml(scene.author) +
      ' · <a href="' + escapeHtml(scene.sourceUrl) + '" rel="noopener noreferrer" target="_blank">' + escapeHtml(scene.license) + '</a>' +
      ' · <span>' + escapeHtml(scene.title) + '</span>';
    var ready = photo.complete && photo.naturalWidth ? Promise.resolve() : new Promise(function (resolve) {
      photo.addEventListener('load', resolve, { once: true });
      photo.addEventListener('error', resolve, { once: true });
      setTimeout(resolve, 4000);
    });
    ready.then(function () {
      layoutPlane();
      paintPins();
      if (activeId) {
        var point = pointOf(scene, activeId);
        applyCamera(point, { immediate: Boolean(opts && opts.immediate) });
      } else {
        applyCamera(null, { immediate: true });
      }
    });
  }

  function paintPins() {
    pinsHost.textContent = '';
    pinNodes.clear();
    scenes[sceneIndex].points && Object.keys(scenes[sceneIndex].points).forEach(function (placeId) {
      var place = placeById(placeId);
      var point = pointOf(scenes[sceneIndex], placeId);
      if (!place || !point) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pmap-pin';
      button.style.left = (point.x * 100).toFixed(3) + '%';
      button.style.top = (point.y * 100).toFixed(3) + '%';
      button.dataset.place = place.id;
      var number = places.indexOf(place) + 1;
      button.innerHTML = '<span class="pmap-pin-dot" aria-hidden="true">' + number + '</span>' +
        '<span class="pmap-pin-name">' + escapeHtml(place.name) + '</span>';
      button.setAttribute('aria-label', 'Mở không gian ' + place.name);
      button.addEventListener('click', function (event) {
        event.preventDefault();
        activate(place.id, { from: 'pin' });
      });
      pinsHost.appendChild(button);
      pinNodes.set(place.id, button);
      button.hidden = activeGroup !== 'all' && place.groupIds.indexOf(activeGroup) === -1;
    });
    markCurrentPin();
  }

  function markCurrentPin() {
    pinNodes.forEach(function (node, id) {
      var on = id === activeId;
      node.classList.toggle('is-current', on);
      node.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function renderViews() {
    scenes.forEach(function (scene, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pmap-view';
      button.dataset.scene = String(index);
      button.setAttribute('aria-pressed', String(index === 0));
      button.textContent = scene.label;
      button.addEventListener('click', function () {
        if (index === sceneIndex) return;
        renderScene(index);
        if (activeId) {
          var point = pointOf(scenes[index], activeId);
          if (!point) activeId = null;
        }
        updateSelection();
      });
      viewHost.appendChild(button);
    });
  }

  function renderFilters() {
    function add(groupId, label, count) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pmap-filter';
      button.dataset.group = groupId;
      button.setAttribute('aria-pressed', String(groupId === 'all'));
      button.textContent = label + (count ? ' (' + count + ')' : '');
      button.addEventListener('click', function () { setGroup(groupId); });
      filtersHost.appendChild(button);
    }
    add('all', 'Tất cả', places.length);
    groups.forEach(function (group) {
      var count = places.filter(function (place) { return place.groupIds.indexOf(group.id) !== -1; }).length;
      if (count) add(group.id, group.name, count);
    });
  }

  function renderList() {
    places.forEach(function (place, index) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.place = place.id;
      var located = Boolean(sceneOf(place.id));
      button.innerHTML = '<span class="pmap-list-num" aria-hidden="true">' + (index + 1) + '</span>' +
        '<span class="pmap-list-name">' + escapeHtml(place.name) + '</span>' +
        '<span class="pmap-list-meta">' + (located ? 'trên ảnh' : 'chưa định vị') + '</span>';
      button.addEventListener('click', function () { select(place.id, { focusScene: true }); });
      item.appendChild(button);
      listHost.appendChild(item);
      listNodes.set(place.id, { item: item, button: button, place: place });
    });
  }

  function renderPanel(place) {
    if (!place) {
      panelHost.innerHTML = '<p class="pmap-hint">Chọn một địa danh ở danh sách hoặc trên ảnh để xem ảnh, mô tả ngắn và mở trang chi tiết.</p>';
      return;
    }
    var media = primaryMedia(place);
    var tags = groupNames(place);
    var located = Boolean(sceneOf(place.id));
    var favorite = window.DAO_VIET_FAVORITES && typeof window.DAO_VIET_FAVORITES.buttonMarkup === 'function'
      ? window.DAO_VIET_FAVORITES.buttonMarkup({ regionId: 'vung-tau', placeId: place.id, name: place.name }, 'pmap-fav')
      : '';
    panelHost.innerHTML =
      (media ? '<img class="pmap-thumb" src="' + escapeHtml(media.file) + '" alt="" width="320" height="180" loading="lazy" decoding="async">' : '') +
      '<p class="pmap-panel-groups">' + escapeHtml(tags.join(' · ') || 'Điểm dừng') + '</p>' +
      '<h3>' + escapeHtml(place.name) + '</h3>' +
      '<p>' + escapeHtml(leadOf(place)) + '</p>' +
      (located
        ? '<p class="pmap-hint">Đã đối chiếu trên ảnh: ' + escapeHtml(sceneLabel(place.id)) + '.</p>'
        : '<p class="pmap-hint">' + escapeHtml(unplaced[place.id] || 'Chưa định vị được trên các ảnh hiện có.') + '</p>') +
      '<div class="pmap-actions">' +
        '<button type="button" class="pmap-open" data-open-place="' + escapeHtml(place.id) + '">Bước vào không gian <span aria-hidden="true">→</span></button>' +
        '<a class="pmap-open pmap-open--ghost" href="' + plannerHref(place) + '">Thêm vào lịch trình</a>' +
        favorite +
      '</div>' +
      '<p class="pmap-foot"><strong>Trang chi tiết:</strong> <a href="' + detailHref(place) + '">' + escapeHtml(place.name) + '</a> (liên kết thường khi tắt JavaScript).</p>';
    var opener = panelHost.querySelector('[data-open-place]');
    if (opener) opener.addEventListener('click', function () { activate(place.id, { from: 'panel' }); });
  }

  function sceneLabel(placeId) {
    var scene = sceneOf(placeId);
    return scene ? scene.title : '';
  }

  function updateSelection() {
    listNodes.forEach(function (entry, id) {
      entry.button.setAttribute('aria-current', id === activeId ? 'true' : 'false');
    });
    markCurrentPin();
    if (activeId) renderPanel(placeById(activeId));
    else renderPanel(null);
  }

  function select(id, opts) {
    if (!placeById(id)) return;
    activeId = id;
    var scene = sceneOf(id);
    if (scene && (opts && opts.focusScene)) {
      var index = scenes.indexOf(scene);
      if (index !== sceneIndex) renderScene(index);
    }
    updateSelection();
    if (scene) applyCamera(pointOf(scene, id));
    else applyCamera(null);
  }

  function setGroup(groupId) {
    activeGroup = groupId;
    filtersHost.querySelectorAll('.pmap-filter').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.group === groupId));
    });
    listNodes.forEach(function (entry) {
      var visible = groupId === 'all' || entry.place.groupIds.indexOf(groupId) !== -1;
      entry.item.hidden = !visible;
    });
    pinsHost.querySelectorAll('.pmap-pin').forEach(function (button) {
      var place = placeById(button.dataset.place);
      button.hidden = !place || (groupId !== 'all' && place.groupIds.indexOf(groupId) === -1);
    });
  }

  /* ---------- chuyển cảnh ---------- */
  function activate(id, context) {
    var place = placeById(id);
    if (!place) return;
    var allow = !window.DV_SPATIAL || typeof window.DV_SPATIAL.enter !== 'function';
    select(id);
    if (window.DV_SPATIAL && typeof window.DV_SPATIAL.enter === 'function') {
      var button = pinNodes.get(id) || (listNodes.get(id) && listNodes.get(id).button) || panelHost.querySelector('[data-open-place]');
      window.DV_SPATIAL.enter({
        place: place,
        href: detailHref(place),
        trigger: button,
        hero: (primaryMedia(place) || {}).file,
        scene: scenes[sceneIndex],
        point: pointOf(sceneOf(id), id),
        origin: context && context.from
      });
    } else if (allow) {
      location.href = detailHref(place);
    }
  }

  /* ---------- trạng thái trước đó ---------- */
  function saveState() {
    try {
      sessionStorage.setItem('dv:photoMapState', JSON.stringify({
        scene: sceneIndex, place: activeId, group: activeGroup,
        scrollY: window.scrollY, at: Date.now()
      }));
    } catch (error) { /* chế độ riêng tư: bỏ qua */ }
  }
  host.addEventListener('click', function (event) {
    var pin = event.target.closest('.pmap-pin,[data-open-place]');
    if (pin) saveState();
  });
  window.addEventListener('pagehide', saveState);

  function restore() {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('dv:photoMapState') || 'null'); } catch (error) { saved = null; }
    var placeParam = stateParams.get('place');
    var sceneParam = stateParams.has('view') ? Number(stateParams.get('view')) : NaN;
    if (placeParam && placeById(placeParam)) activeId = placeParam;
    if (!activeId && saved && saved.place && placeById(saved.place)) activeId = saved.place;
    if (Number.isInteger(sceneParam) && scenes[sceneParam]) sceneIndex = sceneParam;
    else if (saved && Number.isInteger(saved.scene) && scenes[saved.scene]) sceneIndex = saved.scene;
    if (activeId && !pointOf(scenes[sceneIndex], activeId)) {
      var scene = sceneOf(activeId);
      if (scene) sceneIndex = scenes.indexOf(scene);
    }
    return saved;
  }

  /* ---------- khởi động ---------- */
  var resetButton = document.getElementById('pmap-reset');
  if (resetButton) {
    resetButton.addEventListener('click', function () {
      activeId = null;
      updateSelection();
      applyCamera(null);
    });
  }

  var saved = restore();
  renderViews();
  renderFilters();
  renderList();
  renderScene(sceneIndex, { immediate: true });
  setGroup((saved && saved.group) || 'all');
  if (activeId) select(activeId);
  else updateSelection();

  if (window.ResizeObserver) {
    new ResizeObserver(function () { layoutPlane(); applyCamera(activeId ? pointOf(scenes[sceneIndex], activeId) : null, { immediate: true }); }).observe(stage);
  } else {
    window.addEventListener('resize', function () { layoutPlane(); applyCamera(activeId ? pointOf(scenes[sceneIndex], activeId) : null, { immediate: true }); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutPlane);

  window.DV_PHOTO_MAP = {
    select: select,
    get activeId() { return activeId; },
    get sceneIndex() { return sceneIndex; },
    saveState: saveState
  };
}());
