/* Trang chủ Dạo Việt đa vùng đất.
 * Số địa danh, nhóm và ảnh đại diện đọc từ dữ liệu có sẵn; thêm vùng mới bằng cách thêm một mục vào REGIONS. */
(function () {
  'use strict';

  var REGIONS = [
    {
      id: 'dalat',
      name: 'Đà Lạt',
      lead: 'Đồi chè, hồ giữa phố, ga tàu cổ và những rặng thông.',
      pageUrl: 'dalat.html',
      threeDUrl: 'dalat-3d.html',
      preferredPlaceId: 'xuanhuong',
      getData: function () {
        var places = Array.isArray(window.DA_LAT_DETAILS) ? window.DA_LAT_DETAILS : [];
        var groups = Array.isArray(window.GROUPS) ? window.GROUPS : [];
        return { places: places, groupCount: groups.length };
      },
      getImage: function (places, preferredId) {
        // Thử lần lượt các trường ảnh có ghi nguồn; dữ liệu hiện tại dùng secondaryImage/secondaryImageCredit.
        var slots = [
          { f: 'secondaryImage2', w: 'secondaryImageWidth2', h: 'secondaryImageHeight2', a: 'secondaryImageAlt2', c: 'secondaryImageCredit2' },
          { f: 'secondaryImage', w: 'secondaryImageWidth', h: 'secondaryImageHeight', a: 'secondaryImageAlt', c: 'secondaryImageCredit' },
          { f: 'image', w: 'imageWidth', h: 'imageHeight', a: 'imageAlt', c: 'imageCredit' }
        ];
        var ordered = places.filter(function (p) { return p.id === preferredId; }).concat(places.filter(function (p) { return p.id !== preferredId; }));
        for (var i = 0; i < ordered.length; i++) {
          for (var s = 0; s < slots.length; s++) {
            var p = ordered[i], slot = slots[s], c = p[slot.c];
            if (p[slot.f] && c && c.author && c.sourceUrl && c.license) {
              return {
                file: p[slot.f], width: p[slot.w] || 1400, height: p[slot.h] || 1050,
                alt: p[slot.a] || p.name, placeName: p.name,
                credit: { author: c.author, title: c.workTitle, source: c.sourceUrl, license: c.license, licenseUrl: c.licenseUrl, edit: 'Ảnh đã tối ưu kích thước.' }
              };
            }
          }
        }
        return null;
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
          credit: { author: media.author, title: decodeURIComponent(String(media.sourceUrl).split('File:')[1] || media.sourceUrl), source: media.sourceUrl, license: media.license, licenseUrl: media.licenseUrl, edit: (media.verification && media.verification.note) || media.note || 'Ảnh đã tối ưu kích thước.' }
        };
      }
    }
  ];

  var UPCOMING = []; // Hà Giang chưa công bố: ẩn khỏi trang chủ đến khi có quyết định vùng đất thứ ba.

  var HERO_CREDIT = {
    place: 'Trang chủ · ảnh nền', file: 'images/detail-secondary-2/xuanhuong.webp', author: "P. Hughes",
    title: "Da Lat - Xuan Huong Lake.jpg", source: "https://commons.wikimedia.org/wiki/File:Da_Lat_-_Xuan_Huong_Lake.jpg",
    license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    edit: "Đã chuyển sang WebP và thu nhỏ theo tỷ lệ; không cắt và không phóng to."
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

  if(validRegions.length!==REGIONS.length) console.error('[Dạo Việt] Chưa nạp được một vùng đất.', built.map(b=>[b.region.id,b.count]));
  var totalPlaces = validRegions.reduce(function (sum, b) { return sum + b.count; }, 0);
  if (heroPlaces) heroPlaces.textContent = totalPlaces;
  if (heroRegions) heroRegions.textContent = validRegions.length;

  var records = [HERO_CREDIT];
  var featured=document.getElementById('featured-grid');
  if(featured){
    var picks=[['dalat','ga'],['dalat','caudat'],['vung-tau','bach-dinh'],['vung-tau','mui-nghinh-phong']];
    picks.forEach(function(pair){
      var b=REGIONS.find(r=>r.id===pair[0]),p=b.getData().places.find(p=>p.id===pair[1]);if(!p)return;
      var c=pair[0]==='dalat'?p.imageCredit:(p.media||[]).find(m=>m.role==='primary'&&m.rightsStatus==='approved');
      var file=pair[0]==='dalat'?p.image:c&&c.file;
      if(!c||!file)return;
      var a=el('a','featured-card dv-featured-link');a.href=(pair[0]==='dalat'?'diadanh.html':'vung-tau-diem-den.html')+'?id='+encodeURIComponent(p.id);
      var img=el('img','featured-image');img.src=file;img.alt=p.name;img.loading='lazy';img.decoding='async';a.appendChild(img);
      var body=el('div','featured-body');body.appendChild(el('p','eyebrow',b.name));body.appendChild(el('h3','',p.name));body.appendChild(el('span','region-stats','Khám phá →'));a.appendChild(body);featured.appendChild(a);
      records.push({place:p.name,file:file,author:c.author,title:c.workTitle||p.name,source:c.sourceUrl,license:c.license,licenseUrl:c.licenseUrl,edit:'Ảnh đã tối ưu kích thước.'});
    });
  }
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
    upcomingRoot.hidden = !UPCOMING.length;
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
      li.appendChild(el('span', '', 'Chỉnh sửa: ' + record.edit));
      list.appendChild(li);
    });
    attributionRoot.replaceChildren(list);
  }
}());
