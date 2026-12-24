/* Nạp ảnh và yêu thích cho địa danh nổi bật. Hai chương vùng đất là HTML tĩnh. */
(function () {
  'use strict';

  var catalog = window.DAO_VIET_HOME_CATALOG;
  var featured = document.getElementById('featured-grid');
  var status = document.getElementById('region-fallback-status');
  var attributionRoot = document.getElementById('image-attributions-list');
  var loadingRequested = false;
  var rendered = false;
  if (!featured || !catalog) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render() {
    if (rendered || !catalog.isReady()) return;
    var records = [];
    var picks = [['dalat', 'ga'], ['vung-tau', 'bach-dinh'], ['ha-giang', 'deo-ma-pi-leng'], ['phan-thiet', 'bau-trang']];
    var featuredCards = [];
    picks.forEach(function (pair) {
      var place = catalog.getPlace(pair[0], pair[1]);
      if (!place || !place.image) return;
      var region = catalog.regions.find(function (item) { return item.id === pair[0]; });
      var card = el('article', 'featured-card dv-featured-card');
      var link = el('a', 'dv-featured-link');
      link.href = place.detailUrl;
      link.setAttribute('aria-label', 'Xem chi tiết ' + place.name + ' · ' + place.regionName);
      var img = el('img', 'featured-image');
      img.src = place.image.file;
      img.alt = place.image.alt || place.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      link.appendChild(img);
      var body = el('div', 'featured-body');
      body.appendChild(el('p', 'eyebrow', region ? region.name : place.regionName));
      body.appendChild(el('h3', '', place.name));
      var explore = el('span', 'region-stats', 'Khám phá ');
      var arrow = el('span', '', '→');
      arrow.setAttribute('aria-hidden', 'true');
      explore.appendChild(arrow);
      body.appendChild(explore);
      link.appendChild(body);
      card.appendChild(link);
      if (window.DAO_VIET_FAVORITES) {
        card.appendChild(window.DAO_VIET_FAVORITES.createButton({
          regionId: place.regionId, placeId: place.id, name: place.name
        }, 'featured-favorite-button'));
      }
      if (window.DAO_VIET_TRIP_QUEUE && typeof window.DAO_VIET_TRIP_QUEUE.createButton === 'function') {
        var tripBtn = window.DAO_VIET_TRIP_QUEUE.createButton({
          regionId: place.regionId, placeId: place.id, name: place.name, image: place.image.file
        }, 'featured-trip-add');
        if (tripBtn) card.appendChild(tripBtn);
      }
      featuredCards.push(card);
      records.push({
        place: place.name, file: place.image.file, author: place.image.author,
        title: place.image.title, source: place.image.sourceUrl, license: place.image.license,
        licenseUrl: place.image.licenseUrl, edit: 'Ảnh đã tối ưu kích thước.'
      });
    });
    if (featuredCards.length !== picks.length) {
      showFailure();
      return;
    }
    var active = document.activeElement;
    var activeHref = active && featured.contains(active) ? active.getAttribute('href') : null;
    featured.replaceChildren.apply(featured, featuredCards);
    if (activeHref) {
      var replacement = Array.prototype.find.call(featured.querySelectorAll('a[href]'), function (link) {
        return link.getAttribute('href') === activeHref;
      });
      if (replacement) replacement.focus({ preventScroll: true });
    }
    if (status) status.textContent = '';
    rendered = true;

    if (attributionRoot) {
      var list = el('ul', 'attribution-list home-attribution-list');
      var seen = Object.create(null);
      records.forEach(function (record) {
        if (!record.file || seen[record.file]) return;
        seen[record.file] = true;
        var li = document.createElement('li');
        li.appendChild(el('span', 'attribution-place', record.place));
        li.appendChild(el('code', '', record.file));
        var src = el('span', '', 'Tác giả: ' + record.author + ' · Tác phẩm: ');
        var sourceLink = el('a', '', record.title);
        sourceLink.href = record.source;
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener noreferrer';
        src.appendChild(sourceLink);
        li.appendChild(src);
        var license = el('span', '', 'Giấy phép: ');
        if (record.licenseUrl) {
          var licenseLink = el('a', '', record.license);
          licenseLink.href = record.licenseUrl;
          licenseLink.target = '_blank';
          licenseLink.rel = 'noopener noreferrer';
          license.appendChild(licenseLink);
        } else {
          license.appendChild(document.createTextNode(record.license || ''));
        }
        li.appendChild(license);
        li.appendChild(el('span', '', 'Chỉnh sửa: ' + record.edit));
        list.appendChild(li);
      });
      attributionRoot.replaceChildren(list);
    }
  }

  function showFailure() {
    if (rendered) return;
    if (!status) return;
    var retry = el('button', 'region-retry region-btn', 'Thử tải lại');
    retry.type = 'button';
    retry.addEventListener('click', function () {
      loadingRequested = false;
      status.textContent = 'Đang tải lại ảnh địa danh nổi bật…';
      requestData();
    });
    status.replaceChildren(
      document.createTextNode('Chưa tải được dữ liệu ảnh. Các đường dẫn địa danh vẫn dùng được. '),
      retry
    );
  }

  function requestData() {
    if (loadingRequested || rendered) return;
    loadingRequested = true;
    catalog.load().then(render).catch(showFailure);
  }

  document.addEventListener('dao-viet:catalog-ready', render);
  document.addEventListener('dao-viet:catalog-error', showFailure);
  if (catalog.isReady()) render();
  else if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      requestData();
    }, { rootMargin: '480px 0px' });
    observer.observe(featured);
  } else {
    requestData();
  }
}());
