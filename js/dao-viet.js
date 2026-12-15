/* Trang chủ Dạo Việt — dùng dữ liệu địa danh hiện có làm nguồn thống nhất. */
(function () {
  'use strict';
  var places = window.DA_LAT_DETAILS;
  var groups = window.GROUPS;
  var grid = document.getElementById('featuredGrid');
  if (!grid) return;

  var expected = [
    { id: 'ga', note: 'Kiến trúc và lịch sử', imageKey: 'secondaryImage2' },
    { id: 'langbiang', note: 'Núi rừng và cảnh quan', imageKey: 'secondaryImage2' },
    { id: 'xuanhuong', note: 'Không gian đô thị và dạo bộ', imageKey: 'secondaryImage2' }
  ];
  var byId = {};
  if (Array.isArray(places)) places.forEach(function (place) { byId[place.id] = place; });
  var validPlaces = Array.isArray(places) && places.length === 15;
  var validGroups = Array.isArray(groups) && groups.length === 4;
  if (!validPlaces || !validGroups) {
    console.error('[Dạo Việt] Không thể dựng trang chủ từ data/dalat.js', {
      file: 'data/dalat.js?v=20261215-review1', expectedPlaces: 15,
      actualPlaces: Array.isArray(places) ? places.length : 0,
      expectedGroups: 4, actualGroups: Array.isArray(groups) ? groups.length : 0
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

  var usedAttributions = [];
  expected.forEach(function (featured) {
    var place = byId[featured.id];
    var src = place && place[featured.imageKey];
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
    img.src = src; img.alt = place[featured.imageKey === 'secondaryImage2' ? 'secondaryImageAlt2' : 'secondaryImageAlt'] || place.name;
    img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = function () {
      console.error('[Dạo Việt] Không tải được ảnh thẻ địa danh', { file: src, place: place.id });
      card.classList.add('image-unavailable');
      img.remove();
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
    usedAttributions.push({ place: place.name, file: src, credit: credit });
  });

  var attributionRoot = document.getElementById('image-attributions-list');
  if (attributionRoot && usedAttributions.length) {
    var list = document.createElement('ul'); list.className = 'attribution-list home-feature-attributions';
    usedAttributions.forEach(function (item) {
      var li = document.createElement('li');
      var label = document.createElement('span'); label.className = 'attribution-place';
      label.textContent = item.place + ' · ảnh thẻ trang chủ'; li.appendChild(label);
      var file = document.createElement('code'); file.textContent = item.file; li.appendChild(file);
      var source = document.createElement('span'); source.textContent = 'Tác giả: ' + item.credit.author + ' · Tác phẩm: ';
      var sourceLink = document.createElement('a'); sourceLink.href = item.credit.sourceUrl; sourceLink.target = '_blank'; sourceLink.rel = 'noopener noreferrer'; sourceLink.textContent = item.credit.workTitle;
      source.appendChild(sourceLink); li.appendChild(source);
      var license = document.createElement('span'); license.textContent = 'Giấy phép: ';
      var licenseLink = document.createElement('a'); licenseLink.href = item.credit.licenseUrl; licenseLink.target = '_blank'; licenseLink.rel = 'noopener noreferrer'; licenseLink.textContent = item.credit.license;
      license.appendChild(licenseLink); li.appendChild(license);
      var modification = document.createElement('span'); modification.textContent = 'Chỉnh sửa: ' + (item.credit.modification || 'WebP derivative; resize theo metadata.'); li.appendChild(modification);
      list.appendChild(li);
    });
    attributionRoot.appendChild(list);
  }
}());
