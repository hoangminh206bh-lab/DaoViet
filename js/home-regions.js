/* Trang chủ Dạo Việt đa vùng đất. Dữ liệu chỉ nạp khi vùng đất sắp vào khung nhìn hoặc có yêu cầu gợi ý. */
(function () {
  'use strict';

  var catalog = window.DAO_VIET_HOME_CATALOG;
  var UPCOMING = []; // Hà Giang chưa công bố: ẩn khỏi trang chủ đến khi có quyết định vùng đất thứ ba.
  var HERO_CREDIT = {
    place: 'Trang chủ · ảnh nền', file: 'images/detail-secondary-2/xuanhuong.webp', author: 'P. Hughes',
    title: 'Da Lat - Xuan Huong Lake.jpg', source: 'https://commons.wikimedia.org/wiki/File:Da_Lat_-_Xuan_Huong_Lake.jpg',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    edit: 'Đã chuyển sang WebP và thu nhỏ theo tỷ lệ; không cắt và không phóng to.'
  };
  var grid = document.getElementById('region-grid');
  var upcomingRoot = document.getElementById('region-upcoming');
  var attributionRoot = document.getElementById('image-attributions-list');
  var heroPlaces = document.getElementById('hero-place-count');
  var heroRegions = document.getElementById('hero-region-count');
  var loadingRequested = false;
  var rendered = false;
  if (!grid || !catalog) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render() {
    if (rendered || !catalog.isReady()) return;
    var built = catalog.getRegionSummaries();
    var validRegions = built.filter(function (item) { return item.count > 0 && item.groups > 0; });
    if (!validRegions.length) {
      showFailure();
      return;
    }
    if (validRegions.length !== built.length) console.error('[Dạo Việt] Chưa nạp được một vùng đất.', built.map(function (item) { return [item.region.id, item.count]; }));

    var totalPlaces = validRegions.reduce(function (sum, item) { return sum + item.count; }, 0);
    if (heroPlaces) heroPlaces.textContent = totalPlaces;
    if (heroRegions) heroRegions.textContent = validRegions.length;

    var records = [HERO_CREDIT];
    var featured = document.getElementById('featured-grid');
    if (featured) {
      var picks = [['dalat', 'ga'], ['dalat', 'caudat'], ['vung-tau', 'bach-dinh'], ['vung-tau', 'mui-nghinh-phong']];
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
        body.appendChild(el('span', 'region-stats', 'Khám phá →'));
        link.appendChild(body);
        card.appendChild(link);
        if (window.DAO_VIET_FAVORITES) {
          card.appendChild(window.DAO_VIET_FAVORITES.createButton({
            regionId: place.regionId, placeId: place.id, name: place.name
          }, 'featured-favorite-button'));
        }
        featuredCards.push(card);
        records.push({
          place: place.name, file: place.image.file, author: place.image.author,
          title: place.image.title, source: place.image.sourceUrl, license: place.image.license,
          licenseUrl: place.image.licenseUrl, edit: 'Ảnh đã tối ưu kích thước.'
        });
      });
      featured.replaceChildren.apply(featured, featuredCards);
    }

    var cards = validRegions.map(function (item) {
      var region = item.region;
      var card = el('article', 'region-card');
      card.setAttribute('data-region', region.id);

      var mediaLink = el('a', 'region-media');
      mediaLink.href = region.pageUrl;
      mediaLink.setAttribute('aria-label', 'Khám phá ' + region.name);
      if (item.image) {
        var img = document.createElement('img');
        img.src = item.image.file;
        img.alt = item.image.alt;
        img.width = item.image.width || 1400;
        img.height = item.image.height || 900;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.onerror = function () {
          console.error('[Dạo Việt] Không tải được ảnh vùng đất', { file: item.image.file, region: region.id });
          card.classList.add('image-unavailable');
          img.remove();
        };
        mediaLink.appendChild(img);
        records.push({
          place: region.name + ' · ảnh đại diện', file: item.image.file,
          author: item.image.credit.author, title: item.image.credit.title,
          source: item.image.credit.source, license: item.image.credit.license,
          licenseUrl: item.image.credit.licenseUrl, edit: item.image.credit.edit
        });
      }

      var body = el('div', 'region-body');
      body.appendChild(el('p', 'eyebrow', 'Vùng đất'));
      body.appendChild(el('h3', '', region.name));
      body.appendChild(el('p', 'region-lead', region.lead));
      body.appendChild(el('p', 'region-stats', item.count + ' địa danh · ' + item.groups + ' nhóm trải nghiệm'));

      var actions = el('div', 'region-actions');
      var explore = el('a', 'region-btn primary', 'Khám phá địa danh →');
      explore.href = region.pageUrl;
      actions.appendChild(explore);
      if (region.threeDUrl) {
        var threeD = el('a', 'region-btn', 'Khám phá 3D');
        threeD.href = region.threeDUrl;
        actions.appendChild(threeD);
      }
      body.appendChild(actions);
      card.appendChild(mediaLink);
      card.appendChild(body);
      return card;
    });
    grid.replaceChildren.apply(grid, cards);
    rendered = true;

    if (upcomingRoot) {
      upcomingRoot.hidden = !UPCOMING.length;
      upcomingRoot.replaceChildren.apply(upcomingRoot, UPCOMING.map(function (item) {
        var li = document.createElement('li');
        li.className = 'region-upcoming-item';
        li.appendChild(el('span', 'region-upcoming-name', item.name));
        li.appendChild(el('span', 'region-upcoming-status', item.status));
        return li;
      }));
    }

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
    var status = document.getElementById('region-fallback-status');
    if (!status) return;
    var retry = el('button', 'region-retry region-btn', 'Thử tải lại');
    retry.type = 'button';
    retry.addEventListener('click', function () {
      loadingRequested = false;
      status.textContent = 'Đang thử tải danh sách vùng đất…';
      requestData();
    });
    status.replaceChildren(
      document.createTextNode('Chưa tải được dữ liệu. Các đường dẫn tổng quan và tour ở trên vẫn dùng được. '),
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
    observer.observe(document.getElementById('vung-dat') || grid);
  } else {
    requestData();
  }
}());
