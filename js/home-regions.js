/* Trang chủ Dạo Việt đa vùng đất.
 * Số địa danh, nhóm và ảnh đại diện đọc từ dữ liệu có sẵn; thêm vùng mới bằng cách thêm một mục vào REGIONS. */
(function () {
  'use strict';

  var REGIONS = [
    {
      id: 'dalat',
      name: 'Đà Lạt',
      lead: 'Cao nguyên với hồ, rừng thông và những địa danh để đi chậm.',
      pageUrl: 'dalat.html',
      threeDUrl: 'dalat-3d.html',
      preferredPlaceId: 'langbiang',
      getData: function () {
        var places = Array.isArray(window.DA_LAT_DETAILS) ? window.DA_LAT_DETAILS : [];
        var groups = Array.isArray(window.GROUPS) ? window.GROUPS : [];
        return { places: places, groupCount: groups.length };
      },
      getImage: function (places, preferredId) {
        var pick = places.find(function (p) { return p.id === preferredId && p.secondaryImage2 && p.secondaryImageCredit2; }) ||
          places.find(function (p) { return p.secondaryImage2 && p.secondaryImageCredit2; });
        if (!pick) return null;
        var c = pick.secondaryImageCredit2;
        return {
          file: pick.secondaryImage2, width: pick.secondaryImageWidth2, height: pick.secondaryImageHeight2,
          alt: pick.secondaryImageAlt2 || pick.name, placeName: pick.name,
          credit: { author: c.author, title: c.workTitle, source: c.sourceUrl, license: c.license, licenseUrl: c.licenseUrl, edit: 'Không có ghi chú chỉnh sửa riêng trong dữ liệu.' }
        };
      }
    },
    {
      id: 'vung-tau',
      name: 'Vũng Tàu',
      lead: 'Biển, mũi đá và di tích, từ Bãi Sau đến Đình Thắng Tam.',
      pageUrl: 'vung-tau.html',
      threeDUrl: 'vung-tau-3d.html',
      preferredPlaceId: 'mui-nghinh-phong',
      getData: function () {
        var data = window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
        var places = data && Array.isArray(data.places) ? data.places : [];
        var groups = data && Array.isArray(data.groups) ? data.groups : [];
        var used = groups.filter(function (g) { return places.some(function (p) { return (p.groupIds || []).indexOf(g.id) !== -1; }); });
        return { places: places, groupCount: used.length };
      },
      getImage: function (places, preferredId) {
        var pick = places.find(function (p) { return p.id === preferredId; });
        var media = pick && (pick.media || []).find(function (m) { return m.role === 'primary' && m.rightsStatus === 'approved'; });
        if (!media) return null;
        return {
          file: media.file, width: media.width, height: media.height,
          alt: media.alt || pick.name, placeName: pick.name,
          credit: { author: media.author, title: decodeURIComponent(String(media.sourceUrl).split('File:')[1] || media.sourceUrl), source: media.sourceUrl, license: media.license, licenseUrl: media.licenseUrl, edit: (media.verification && media.verification.note) || media.note || 'Không có ghi chú chỉnh sửa riêng trong dữ liệu.' }
        };
      }
    }
  ];

  var UPCOMING = [{ name: 'Hà Giang', status: 'Đang chuẩn bị' }];

  var HERO_CREDIT = {
    place: 'Trang chủ · ảnh nền', file: 'images/dalat-dawn.webp', author: 'Quang Nguyen Vinh',
    title: 'Scenic view of mountains during dawn', source: 'https://www.pexels.com/photo/scenic-view-of-mountains-during-dawn-2582526/',
    license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/',
    edit: 'Bản WebP ngang. Hồ sơ nguồn hiện có gán ảnh này cho Pexels 2582526; chưa có đối chiếu độc lập giữa binary và ảnh gốc.'
  };

  var grid = document.getElementById('region-grid');
  var upcomingRoot = document.getElementById('region-upcoming');
  var attributionRoot = document.getElementById('image-attributions-list');
  var heroPlaces = document.getElementById('hero-place-count');
  var heroRegions = document.getElementById('hero-region-count');
  if (!grid) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var built = REGIONS.map(function (region) {
    var data = region.getData();
    var image = region.getImage(data.places, region.preferredPlaceId);
    return { region: region, count: data.places.length, groups: data.groupCount, image: image };
  });

  var validRegions = built.filter(function (b) { return b.count > 0 && b.groups > 0; });
  if (!validRegions.length) {
    grid.replaceChildren(el('p', 'home-fallback', 'Danh sách vùng đất đang gặp sự cố tải. Hãy thử tải lại trang.'));
    return;
  }

  var totalPlaces = validRegions.reduce(function (sum, b) { return sum + b.count; }, 0);
  if (heroPlaces) heroPlaces.textContent = totalPlaces;
  if (heroRegions) heroRegions.textContent = validRegions.length;

  var records = [HERO_CREDIT];
  var cards = validRegions.map(function (b) {
    var r = b.region;
    var card = el('article', 'region-card');
    card.setAttribute('data-region', r.id);

    var mediaLink = el('a', 'region-media');
    mediaLink.href = r.pageUrl;
    mediaLink.setAttribute('aria-label', 'Khám phá ' + r.name);
    if (b.image) {
      var img = document.createElement('img');
      img.src = b.image.file;
      img.alt = b.image.alt;
      img.width = b.image.width || 1400;
      img.height = b.image.height || 900;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = function () { console.error('[Dạo Việt] Không tải được ảnh vùng đất', { file: b.image.file, region: r.id }); card.classList.add('image-unavailable'); img.remove(); };
      mediaLink.appendChild(img);
      records.push({ place: r.name + ' · ảnh đại diện', file: b.image.file, author: b.image.credit.author, title: b.image.credit.title, source: b.image.credit.source, license: b.image.credit.license, licenseUrl: b.image.credit.licenseUrl, edit: b.image.credit.edit });
    }

    var body = el('div', 'region-body');
    body.appendChild(el('p', 'eyebrow', 'Vùng đất'));
    body.appendChild(el('h3', '', r.name));
    body.appendChild(el('p', 'region-lead', r.lead));
    body.appendChild(el('p', 'region-stats', b.count + ' địa danh · ' + b.groups + ' nhóm trải nghiệm'));

    var actions = el('div', 'region-actions');
    var explore = el('a', 'region-btn primary', 'Khám phá địa danh →');
    explore.href = r.pageUrl;
    var threeD = el('a', 'region-btn', 'Khám phá 3D');
    threeD.href = r.threeDUrl;
    actions.appendChild(explore);
    actions.appendChild(threeD);
    body.appendChild(actions);

    card.appendChild(mediaLink);
    card.appendChild(body);
    return card;
  });
  grid.replaceChildren.apply(grid, cards);

  if (upcomingRoot) {
    upcomingRoot.replaceChildren.apply(upcomingRoot, UPCOMING.map(function (item) {
      var li = el('li', 'region-upcoming-item');
      li.appendChild(el('span', 'region-upcoming-name', item.name));
      li.appendChild(el('span', 'region-upcoming-status', item.status));
      return li;
    }));
  }

  if (attributionRoot) {
    var list = el('ul', 'attribution-list home-attribution-list');
    var seen = Object.create(null);
    records.forEach(function (record) {
      if (seen[record.file]) return;
      seen[record.file] = true;
      var li = document.createElement('li');
      li.appendChild(el('span', 'attribution-place', record.place));
      li.appendChild(el('code', '', record.file));
      var src = el('span', '', 'Tác giả: ' + record.author + ' · Tác phẩm: ');
      var a = el('a', '', record.title);
      a.href = record.source; a.target = '_blank'; a.rel = 'noopener noreferrer';
      src.appendChild(a); li.appendChild(src);
      var lic = el('span', '', 'Giấy phép: ');
      if (record.licenseUrl) {
        var la = el('a', '', record.license);
        la.href = record.licenseUrl; la.target = '_blank'; la.rel = 'noopener noreferrer';
        lic.appendChild(la);
      } else {
        lic.appendChild(document.createTextNode(record.license));
      }
      li.appendChild(lic);
      li.appendChild(el('span', '', 'Chỉnh sửa / xác minh: ' + record.edit));
      list.appendChild(li);
    });
    attributionRoot.replaceChildren(list);
  }
}());
