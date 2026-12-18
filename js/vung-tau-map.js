/* Map explorer for the Vũng Tàu overview.
 * Pins are buttons over the existing Copernicus relief image; selection, group
 * filter, favourites and the planner hand-off reuse the page's existing data and
 * helpers. No routes, distances or travel times are inferred. */
(function () {
  'use strict';

  var module = window.DAO_VIET_VUNG_TAU;
  var data = module && module.VUNG_TAU_DATA;
  var pinsHost = document.getElementById('vt-map-pins');
  var filtersHost = document.getElementById('vt-map-filters');
  var detailHost = document.getElementById('vt-map-detail');
  var mapSection = document.getElementById('ban-do');
  if (!data || !Array.isArray(data.places) || !pinsHost || !filtersHost || !detailHost) return;

  var PINS = [
    { id: 'hai-dang-vung-tau', x: 31.64, y: 59.82 },
    { id: 'tuong-chua-kito-vua', x: 48.80, y: 72.50 },
    { id: 'mui-nghinh-phong', x: 46.80, y: 82.56 },
    { id: 'bai-sau', x: 77.47, y: 45.54 },
    { id: 'thap-quang-truong-tam-thang', x: 80.86, y: 40.93 },
    { id: 'dinh-than-thang-tam', x: 45.27, y: 49.43 },
    { id: 'bai-truoc', x: 22.69, y: 43.47 },
    { id: 'bach-dinh', x: 9.10, y: 32.10 }
  ];
  var groups = Array.isArray(data.groups) ? data.groups : [];
  var places = data.places.filter(function (place) {
    return PINS.some(function (pin) { return pin.id === place.id; });
  });
  if (!places.length) return;

  var escapeHtml = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  };
  var activeGroup = 'all';
  var activePlace = places[0].id;

  function placeById(id) {
    return places.find(function (place) { return place.id === id; }) || null;
  }
  function groupNames(place) {
    return place.groupIds.map(function (id) {
      var group = groups.find(function (item) { return item.id === id; });
      return group ? group.name : '';
    }).filter(Boolean);
  }
  function primaryMedia(place) {
    var media = Array.isArray(place.media) ? place.media : [];
    return media.find(function (item) { return item.rightsStatus === 'approved'; }) || media[0] || null;
  }
  function summaryOf(place) {
    var text = (place.content && place.content.introduction) || '';
    var first = text.split(/(?<=\.)\s/)[0] || text;
    return first.length > 190 ? first.slice(0, 187).trimEnd() + '…' : first;
  }
  function matches(place) {
    return activeGroup === 'all' || place.groupIds.indexOf(activeGroup) !== -1;
  }

  function buildPins() {
    pinsHost.innerHTML = '';
    PINS.forEach(function (pin, index) {
      var place = placeById(pin.id);
      if (!place) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'vt-map-pin';
      button.style.left = pin.x + '%';
      button.style.top = pin.y + '%';
      button.dataset.place = pin.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Chọn ' + place.name + ' trên sơ đồ');
      button.innerHTML = '<span aria-hidden="true">' + (index + 1) + '</span>';
      button.addEventListener('click', function () { select(pin.id); });
      pinsHost.appendChild(button);
    });
  }

  function buildFilters() {
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'vt-map-filter is-active';
    all.dataset.mapGroup = 'all';
    all.setAttribute('aria-pressed', 'true');
    all.textContent = 'Tất cả';
    all.addEventListener('click', function () { setGroup('all'); });
    filtersHost.appendChild(all);
    groups.forEach(function (group) {
      var count = places.filter(function (place) { return place.groupIds.indexOf(group.id) !== -1; }).length;
      if (!count) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'vt-map-filter';
      button.dataset.mapGroup = group.id;
      button.setAttribute('aria-pressed', 'false');
      button.textContent = group.name + ' (' + count + ')';
      button.addEventListener('click', function () { setGroup(group.id); });
      filtersHost.appendChild(button);
    });
  }

  function buildList() {
    var list = document.createElement('ul');
    list.className = 'vt-map-list';
    list.setAttribute('aria-label', 'Chọn điểm trên bản đồ');
    places.forEach(function (place) {
      var item = document.createElement('li');
      item.dataset.place = place.id;
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.place = place.id;
      button.setAttribute('aria-pressed', 'false');
      button.textContent = place.name;
      button.addEventListener('click', function () { select(place.id); });
      item.appendChild(button);
      list.appendChild(item);
    });
    filtersHost.insertAdjacentElement('afterend', list);
  }

  function renderDetail(id) {
    var place = placeById(id);
    if (!place) return;
    var media = primaryMedia(place);
    var tags = groupNames(place);
    var favorite = window.DAO_VIET_FAVORITES && typeof window.DAO_VIET_FAVORITES.buttonMarkup === 'function'
      ? window.DAO_VIET_FAVORITES.buttonMarkup({ regionId: 'vung-tau', placeId: place.id, name: place.name }, 'vt-map-favorite')
      : '';
    detailHost.innerHTML =
      (media ? '<img class="vt-map-thumb" src="' + escapeHtml(media.file) + '" alt="' + escapeHtml(media.alt || '') + '" width="320" height="240" loading="lazy" decoding="async">' : '<span class="vt-map-thumb" aria-hidden="true"></span>') +
      '<div class="vt-map-detail-copy">' +
        '<p class="vt-map-kicker">' + escapeHtml(tags.join(' · ') || 'Điểm dừng') + '</p>' +
        '<h3>' + escapeHtml(place.name) + '</h3>' +
        '<p>' + escapeHtml(summaryOf(place)) + '</p>' +
        '<div class="vt-map-actions">' +
          '<a class="vt-cta" href="dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html">Xem trang chi tiết <span aria-hidden="true">→</span></a>' +
          '<a class="vt-cta vt-cta-alt" href="lap-ke-hoach.html?add=vung-tau%3A' + encodeURIComponent(place.id) + '">Thêm vào lịch trình</a>' +
          favorite +
        '</div>' +
      '</div>';
  }

  function syncPressed() {
    Array.prototype.forEach.call(document.querySelectorAll('#ban-do [data-place]'), function (node) {
      if (node.tagName === 'BUTTON') node.setAttribute('aria-pressed', node.dataset.place === activePlace ? 'true' : 'false');
    });
  }

  function select(id) {
    if (!placeById(id)) return;
    activePlace = id;
    syncPressed();
    renderDetail(id);
  }

  function setGroup(groupId) {
    activeGroup = groupId;
    Array.prototype.forEach.call(filtersHost.querySelectorAll('button'), function (button) {
      var on = button.dataset.mapGroup === groupId;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('#ban-do [data-place]'), function (node) {
      var place = placeById(node.dataset.place);
      if (!place) return;
      var visible = matches(place);
      if (node.classList.contains('vt-map-pin')) node.hidden = !visible;
      var item = node.closest('li');
      if (item) item.hidden = !visible;
    });
    var current = placeById(activePlace);
    if (!current || !matches(current)) {
      var next = places.find(matches);
      if (next) select(next.id);
    }
  }

  buildPins();
  buildFilters();
  buildList();
  select(activePlace);

  // Deep links (#ban-do) open the disclosure without hijacking the scroll position.
  if (mapSection && (location.hash === '#ban-do' || new URLSearchParams(location.search).has('map'))) {
    var details = mapSection.querySelector('details');
    if (details) details.open = true;
  }
}());
