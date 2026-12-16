/* Trang chủ Dạo Việt — dùng dữ liệu địa danh hiện có làm nguồn thống nhất. */
(function () {
  'use strict';
  var places = window.DA_LAT_DETAILS;
  var groups = window.GROUPS;
  var grid = document.getElementById('featuredGrid');
  var attributionRoot = document.getElementById('image-attributions-list');
  if (!grid) return;

  var expected = [
    { id: 'ga', note: 'Kiến trúc và lịch sử' },
    { id: 'langbiang', note: 'Núi rừng và cảnh quan' },
    { id: 'xuanhuong', note: 'Dạo bộ quanh hồ' }
  ];
  var byId = {};
  if (Array.isArray(places)) places.forEach(function (place) { byId[place.id] = place; });
  var validPlaces = Array.isArray(places) && places.length > 0 && places.every(function (p) { return p && p.id; });
  var validGroups = Array.isArray(groups) && groups.length > 0;
  if (!validPlaces || !validGroups) {
    console.error('[Dạo Việt] Không thể dựng trang chủ từ data/dalat.js', {
      file: 'data/dalat.js?v=20261216-major1',
      actualPlaces: Array.isArray(places) ? places.length : 0,
      actualGroups: Array.isArray(groups) ? groups.length : 0
    });
    grid.innerHTML = '<p class="home-fallback">Danh sách địa danh đang gặp sự cố tải. Hãy thử tải lại trang hoặc <a href="dalat.html">mở hành trình Đà Lạt</a>.</p>';
    return;
  }

  ['hero-place-count', 'all-place-count'].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.textContent = places.length;
  });
  ['hero-group-count', 'all-group-count'].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.textContent = groups.length;
  });

  var records = [
    { place: 'Đà Lạt · ảnh nền ngang', file: 'images/dalat-dawn.webp', author: 'Quang Nguyen Vinh', title: 'Scenic view of mountains during dawn', source: 'https://www.pexels.com/photo/scenic-view-of-mountains-during-dawn-2582526/', license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/', edit: 'Bản WebP ngang. Hồ sơ nguồn hiện có gán ảnh này cho Pexels 2582526; chưa có đối chiếu độc lập giữa binary và ảnh gốc.' },
    { place: 'Đà Lạt · ảnh nền dọc', file: 'images/dalat-dawn-tall.webp', author: 'Quang Nguyen Vinh', title: 'Scenic view of mountains during dawn', source: 'https://www.pexels.com/photo/scenic-view-of-mountains-during-dawn-2582526/', license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/', edit: 'Bản WebP dọc/crop cho màn hình đứng. Hồ sơ nguồn hiện có gán ảnh cho Pexels 2582526; chưa có đối chiếu độc lập giữa binary này và ảnh gốc.' }
  ];
  expected.forEach(function (featured) {
    var place = byId[featured.id];
    var src = place && place.secondaryImage2;
    var credit = place && place.secondaryImageCredit2;
    if (!place || !src || !credit || !credit.author || !credit.sourceUrl || !credit.licenseUrl) {
      console.error('[Dạo Việt] Thiếu dữ liệu/nguồn ảnh thẻ địa danh', {
        file: 'data/dalat.js', id: featured.id, image: src || null,
        hasCredit: !!credit, hasSource: !!(credit && credit.sourceUrl), hasLicense: !!(credit && credit.licenseUrl)
      });
      return;
    }
    var card = document.createElement('article');
    card.className = 'featured-card';
    var imageLink = document.createElement('a');
    imageLink.className = 'featured-image';
    imageLink.href = 'diadanh.html?id=' + encodeURIComponent(place.id) + '&from=home';
    imageLink.setAttribute('aria-label', 'Mở chi tiết ' + place.name);
    var img = document.createElement('img');
    img.src = src; img.alt = place.secondaryImageAlt2 || place.name;
    img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = function () {
      console.error('[Dạo Việt] Không tải được ảnh thẻ địa danh', { file: src, place: place.id });
      card.classList.add('image-unavailable'); img.remove();
    };
    imageLink.appendChild(img);
    var body = document.createElement('div'); body.className = 'featured-body';
    var heading = document.createElement('h3'); heading.textContent = place.name;
    var focus = document.createElement('p'); focus.className = 'featured-focus'; focus.textContent = featured.note;
    var description = document.createElement('p'); description.className = 'featured-desc'; description.textContent = place.lead;
    var link = document.createElement('a'); link.className = 'featured-link';
    link.href = imageLink.href; link.textContent = 'Đọc về ' + place.name;
    body.appendChild(heading); body.appendChild(focus); body.appendChild(description); body.appendChild(link);
    card.appendChild(imageLink); card.appendChild(body); grid.appendChild(card);
    records.push({
      place: place.name + ' · ảnh thẻ trang chủ', file: src,
      author: credit.author, title: credit.workTitle, source: credit.sourceUrl,
      license: credit.license, licenseUrl: credit.licenseUrl,
      edit: credit.modification || 'WebP derivative; ghi chú chỉnh sửa chưa có trong metadata.'
    });
  });

  if (attributionRoot) {
    var list = document.createElement('ul'); list.className = 'attribution-list home-attribution-list';
    var renderedFiles = Object.create(null);
    records.forEach(function (record) {
      if (renderedFiles[record.file]) return;
      renderedFiles[record.file] = true;
      var li = document.createElement('li');
      function text(tag, className, value) {
        var node = document.createElement(tag); if (className) node.className = className;
        node.textContent = value; li.appendChild(node); return node;
      }
      text('span', 'attribution-place', record.place);
      text('code', '', record.file);
      var source = text('span', '', 'Tác giả: ' + record.author + ' · Tác phẩm: ');
      var sourceLink = document.createElement('a'); sourceLink.href = record.source; sourceLink.target = '_blank'; sourceLink.rel = 'noopener noreferrer'; sourceLink.textContent = record.title; source.appendChild(sourceLink);
      var license = text('span', '', 'Giấy phép: ');
      var licenseLink = document.createElement('a'); licenseLink.href = record.licenseUrl; licenseLink.target = '_blank'; licenseLink.rel = 'noopener noreferrer'; licenseLink.textContent = record.license; license.appendChild(licenseLink);
      text('span', '', 'Chỉnh sửa / xác minh: ' + record.edit);
      list.appendChild(li);
    });
    attributionRoot.replaceChildren(list);
  }
}());
