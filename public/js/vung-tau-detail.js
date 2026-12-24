(function () {
  'use strict';

function setDocumentTitle(value) {
  if (window.DV_I18N && typeof window.DV_I18N.setTitle === 'function') window.DV_I18N.setTitle(value);
  else document.title = value;
}

function setMetaDescription(value) {
  const meta = document.querySelector('meta[name=description]');
  if (!meta) return;
  const translated = window.DV_I18N && typeof window.DV_I18N.t === 'function' ? window.DV_I18N.t(value) : value;
  meta.setAttribute('content', translated);
}


  const regionId = (document.body && document.body.dataset && document.body.dataset.region) || 'vung-tau';
  const REGION_INFO = {
    'vung-tau': { name: 'Vũng Tàu', page: 'vung-tau.html', detailBase: 'dia-danh/vung-tau/', template: 'vung-tau-diem-den.html', mod: window.DAO_VIET_VUNG_TAU, key: 'VUNG_TAU_DATA' },
    'ha-giang': { name: 'Hà Giang', page: 'ha-giang.html', detailBase: 'dia-danh/ha-giang/', template: 'ha-giang-diem-den.html', mod: window.DAO_VIET_HA_GIANG, key: 'HA_GIANG_DATA' },
    'phan-thiet': { name: 'Phan Thiết', page: 'phan-thiet.html', detailBase: 'dia-danh/phan-thiet/', template: 'phan-thiet-diem-den.html', mod: window.DAO_VIET_PHAN_THIET, key: 'PHAN_THIET_DATA' }
  };
  const info = REGION_INFO[regionId] || REGION_INFO['vung-tau'];
  const moduleData = info.mod;
  const data = moduleData && moduleData[info.key];
  if (!data?.places?.length && document.getElementById('static-intro')) return;
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || document.body.dataset.placeId;
  const place = data && data.places.find((item) => item.id === requestedId);
  const content = document.getElementById('detail-content');
  const error = document.getElementById('detail-error');
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const groupId = params.get('nhom') || params.get('group');
  const validGroup = data && data.groups.some((group) => group.id === groupId) ? groupId : 'all';
  const returnGroup = place && validGroup !== 'all' && place.groupIds.includes(validGroup) ? validGroup : 'all';
  const fromTour = Boolean(regionId === 'vung-tau' && place && params.get('from') === 'tour');
  const returnUrl = fromTour ? `vung-tau-3d.html#${encodeURIComponent(place.id)}` : `${info.page}${returnGroup === 'all' ? '' : `?nhom=${encodeURIComponent(returnGroup)}`}${place ? `#diem-${encodeURIComponent(place.id)}` : ''}`;
  document.getElementById('detail-return').href = returnUrl;
  if (fromTour) {
    document.getElementById('detail-return').textContent = '← Quay lại hành trình 3D';
  }
  document.getElementById('error-return').href = `${info.page}${validGroup === 'all' ? '' : `?nhom=${encodeURIComponent(validGroup)}`}`;
  if (!place) {
    error.hidden = false;
    document.title = 'Không tìm thấy địa danh — Dạo Việt';
    document.getElementById('detail-main').focus();
    return;
  }
  document.getElementById('static-intro')?.remove();
  content.hidden = false;
  document.documentElement.setAttribute('data-region', regionId);
  setDocumentTitle(`${place.name} — ${info.name} | Dạo Việt`);
  setMetaDescription(place.content.introduction);
  if (!document.querySelector('link[rel=canonical]')) {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = new URL(info.detailBase + place.id + '.html', document.baseURI).href;
    document.head.appendChild(canonical);
  }
  document.getElementById('detail-title').textContent = place.name;
  const favoriteSlot = document.getElementById('detail-favorite-slot');
  if (favoriteSlot && window.DAO_VIET_FAVORITES) {
    favoriteSlot.appendChild(window.DAO_VIET_FAVORITES.createButton({ regionId: regionId, placeId: place.id, name: place.name }, 'dv-detail-favorite'));
  }
  const detailActions = document.getElementById('detail-actions');
  const firstApproved = (place.media || []).find((item) => item.rightsStatus === 'approved');
  if (detailActions && window.DAO_VIET_TRIP_QUEUE && typeof window.DAO_VIET_TRIP_QUEUE.createButton === 'function') {
    const tripBtn = window.DAO_VIET_TRIP_QUEUE.createButton({
      regionId: regionId,
      placeId: place.id,
      name: place.name,
      image: firstApproved ? firstApproved.file : ''
    }, 'dv-detail-trip-add');
    if (tripBtn) {
      if (favoriteSlot && favoriteSlot.parentNode === detailActions) {
        detailActions.insertBefore(tripBtn, favoriteSlot);
      } else {
        detailActions.appendChild(tripBtn);
      }
    }
  }
  document.getElementById('detail-crumbs').innerHTML = `<a href="index.html">Dạo Việt</a><span aria-hidden="true">›</span><a href="${info.page}">${escapeHtml(info.name)}</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(place.name)}</span>`;

  const sourcesById = new Map(data.sources.map((source) => [source.id, source]));
  // Số trích dẫn gán theo thứ tự xuất hiện; danh sách nguồn cuối trang dùng cùng thứ tự.
  const citeNumbers = new Map();
  const cite = (id) => {
    if (!sourcesById.has(id)) return '';
    if (!citeNumbers.has(id)) citeNumbers.set(id, citeNumbers.size + 1);
    const n = citeNumbers.get(id);
    return `<sup class="vtd-cite"><a href="${escapeHtml(location.pathname + location.search)}#nguon-${escapeHtml(id)}" aria-label="Xem nguồn ${n}: ${escapeHtml(sourcesById.get(id).publisher)}">${n}</a></sup>`;
  };
  const citeAll = (ids) => (ids || []).map(cite).join('');

  const introCitations = citeAll(place.sources);
  document.getElementById('detail-intro').innerHTML = `${escapeHtml(place.content.introduction)} ${introCitations}`;
  if (place.id === 'bach-dinh') {
    const addressSources = citeAll(place.location?.address?.sourceIds);
    document.getElementById('detail-intro').insertAdjacentHTML('afterend', `<p class="vtd-maps-hint">Các nguồn ghi số 4–6 hoặc 6 Trần Phú; xác nhận địa chỉ trước khi đi.${addressSources}</p>`);
  }
  document.getElementById('detail-groups').innerHTML = place.groupIds.map((id) => data.groups.find((group) => group.id === id)).filter(Boolean).map((group) => `<span class="vt-tag">${escapeHtml(group.name)}</span>`).join('');

  // Google Maps: mở access point đã xác minh trước, nếu chỉ có location thì gắn nhãn pin tham khảo; còn lại dùng link được duyệt hoặc tìm theo tên.
  const coordinateUrl = typeof moduleData.buildGoogleMapsUrl === 'function' ? moduleData.buildGoogleMapsUrl(place) : null;
  const accessPointCoordinateUrl = coordinateUrl && place.accessPoint && typeof moduleData.buildGoogleMapsUrl === 'function'
    ? moduleData.buildGoogleMapsUrl({ accessPoint: place.accessPoint })
    : null;
  const coordinateIsAccessPoint = Boolean(coordinateUrl && accessPointCoordinateUrl === coordinateUrl);
  const directionsUrl = !coordinateUrl && typeof moduleData.buildGoogleMapsDirectionsUrl === 'function' ? moduleData.buildGoogleMapsDirectionsUrl(place) : null;
  const searchUrl = !coordinateUrl && !directionsUrl && typeof moduleData.buildGoogleMapsSearchUrl === 'function' ? moduleData.buildGoogleMapsSearchUrl(place) : null;
  if (coordinateUrl || directionsUrl || searchUrl) {
    const mapsSlot = document.getElementById('detail-maps');
    if (coordinateUrl) {
      const coordinateLabel = coordinateIsAccessPoint ? 'Mở lối vào/điểm tiếp cận đã xác minh trên Google Maps' : 'Mở vị trí tham khảo trên Google Maps';
      const coordinateHint = coordinateIsAccessPoint ? '' : '<span class="vtd-maps-hint">Vị trí tham khảo; không nhất thiết là lối vào.</span>';
      mapsSlot.innerHTML = `<a class="vtd-maps-link" href="${escapeHtml(coordinateUrl)}" target="_blank" rel="noopener noreferrer">${coordinateLabel} <span aria-hidden="true">→</span></a>${coordinateHint}`;
    } else if (directionsUrl) {
      mapsSlot.innerHTML = `<a class="vtd-maps-link" href="${escapeHtml(directionsUrl)}" target="_blank" rel="noopener noreferrer">Chỉ đường trên Google Maps <span aria-hidden="true">→</span></a><span class="vtd-maps-hint">${escapeHtml(place.mapsDirections.hint)}</span>`;
    } else {
      mapsSlot.innerHTML = `<a class="vtd-maps-link vtd-maps-search" href="${escapeHtml(searchUrl)}" target="_blank" rel="noopener noreferrer">Tìm trên Google Maps <span aria-hidden="true">→</span></a><span class="vtd-maps-hint">Tìm theo tên địa danh; kiểm tra đúng vị trí trước khi đi.</span>`;
    }
    mapsSlot.hidden = false;
  }

  const plannerUrl = new URL('lap-ke-hoach.html', document.baseURI);
  plannerUrl.searchParams.set('add', regionId + ':' + place.id);
  document.getElementById('detail-planner-link').href = plannerUrl.href;

  const photoRef = sourcesById.get(place.photoReferenceId);
  if (photoRef && new URL(photoRef.url).protocol === 'https:') {
    const wrapper = document.getElementById('detail-photo-reference');
    const link = document.createElement('a');
    link.href = photoRef.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'dv-photo-ref-title';
    titleSpan.textContent = photoRef.title;
    const publisherSpan = document.createElement('span');
    publisherSpan.className = 'dv-photo-ref-publisher';
    publisherSpan.textContent = ' · ' + photoRef.publisher;
    link.textContent = '';
    link.append(titleSpan, publisherSpan);
    const labelSpan = document.createElement('span');
    labelSpan.className = 'dv-photo-ref-label';
    labelSpan.textContent = 'Xem ảnh tại nguồn';
    wrapper.append(labelSpan, ': ', link);
    wrapper.hidden = false;
  }

  const approvedMedia = (place.media || []).filter((item) => item.rightsStatus === 'approved');
  if (approvedMedia.length) {
    // Ảnh chính đứng đầu; ảnh phụ hiển thị dưới dạng thư viện nhỏ, mỗi ảnh có chú thích riêng.
    const figureFor = (item, primary) => `<figure class="vtd-media ${primary ? 'dv-detail-image' : 'vtd-media-secondary'}"><img src="${escapeHtml(item.file)}" alt="${escapeHtml(item.alt)}" width="${item.width}" height="${item.height}" ${primary ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><figcaption>${escapeHtml(item.note)}</figcaption></figure>`;
    const [primaryImage, ...extraImages] = approvedMedia;
    document.getElementById('detail-media').innerHTML = figureFor(primaryImage, true);
    document.getElementById('detail-gallery').innerHTML = extraImages.length ? `<div class="vtd-gallery-extra">${extraImages.map((item) => figureFor(item, false)).join('')}</div>` : '';
    document.getElementById('image-attributions').hidden = false;
    document.getElementById('detail-image-attributions').innerHTML = approvedMedia.map((item) => {
      const licenseCredit = item.license === 'Public domain'
        ? `<a href="${escapeHtml(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">Tình trạng bản quyền: phạm vi công cộng</a>`
        : `giấy phép <a href="${escapeHtml(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.license)}</a>`;
      /* Ảnh lấy từ kho khác Commons (ví dụ khung hình video CC BY) ghi rõ nguồn và
         cách chỉnh sửa thực tế; ảnh Commons giữ nguyên câu ghi công cũ. */
      const sourceLabel = item.sourceLabel ? `Xem nguồn ảnh trên ${escapeHtml(item.sourceLabel)}` : 'Trang hồ sơ ảnh trên Wikimedia Commons';
      const modification = escapeHtml(item.modification || 'Ảnh đã đổi kích thước và chuyển sang WebP.');
      return `<li><strong>${escapeHtml(item.author)}</strong>${item.workTitle ? ', <em>' + escapeHtml(item.workTitle) + '</em>' : ''}, ${item.dateLabel ? escapeHtml(item.dateLabel) : 'ảnh tư liệu năm ' + escapeHtml(item.year)}. <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${sourceLabel}</a>; ${licenseCredit}. ${modification}</li>`;
    }).join('');
  }

  // Thông tin thực tế: nội dung ngắn; nhãn trạng thái nhỏ; ghi chú chi tiết đặt cuối trang.
  const practical = place.practicalInfo || {};
  const statusFor = (item, label) => {
    if (item.kind === 'editorial_hint') return ['Gợi ý của Dạo Việt', 'vtd-pill-hint'];
    if (item.verification?.status === 'partial') return ['Xác nhận trước khi đi', 'vtd-pill-warn'];
    if (label === 'Giờ mở cửa' || label === 'Vé và giá') return ['Tham khảo', 'vtd-pill-warn'];
    return ['Thông tin tham khảo', 'vtd-pill-ok'];
  };
  const practicalGroups = [
    ['Giờ mở cửa', practical.openingHours ? [practical.openingHours] : []],
    ['Vé và giá', practical.ticketPrices || []],
    ['Quy định và chi phí', practical.rules || []],
    ['Đi lại và tiếp cận', practical.accessibility || []],
    ['Lưu ý an toàn', practical.safetyNotes || []],
    ['Thời gian tham quan', practical.suggestedDuration ? [practical.suggestedDuration] : []]
  ];
  const practicalRows = practicalGroups.flatMap(([label, items]) => {
    const rows = items.filter((item) => item && typeof item.text === 'string' && item.text.trim());
    return rows.map((item, index) => {
      const [statusText, statusClass] = statusFor(item, label);
      return `<li class="vtd-practical-item"><span class="vtd-practical-label">${escapeHtml(index ? (label === 'Vé và giá' ? 'Ưu đãi và mức vé khác' : label) : label)}</span><div class="vtd-practical-body"><p>${escapeHtml(item.text)}${citeAll(item.sourceIds)}</p><span class="vtd-pill ${statusClass}">${escapeHtml(statusText)}</span></div></li>`;
    });
  });
  const practicalList = document.getElementById('detail-practical');
  const practicalSection = document.getElementById('practical-section');
  practicalList.innerHTML = practicalRows.join('');
  practicalSection.hidden = practicalRows.length === 0;

  const experiences = (place.content.experiences || [])
    .filter((item) => !/Chỉ nêu hoạt động|Không hứa hẹn mở cửa/i.test(item))
    .map((item) => item.replace(/^Gợi ý Dạo Việt:\s*/i, ''));
  document.getElementById('detail-experiences').innerHTML = experiences.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  document.getElementById('experience-section').hidden = experiences.length === 0;
  const notes = (place.content.preparation || []).filter((item) => !/ảnh đại diện|giờ mở, lịch nhạc nước|không dùng giờ\/giá trong nguồn cũ|nguồn VNAT năm|VNAT năm \d{4} nêu/i.test(item));
  document.getElementById('detail-notes').innerHTML = notes.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  document.getElementById('notes-section').hidden = notes.length === 0;
  const columnsWrap = document.querySelector('.vtd-columns');
  if (columnsWrap) columnsWrap.hidden = experiences.length === 0 && notes.length === 0;

  const facts = (place.facts || []).filter((fact) => fact.verification?.status !== 'partial' && Array.isArray(fact.sourceIds) && fact.sourceIds.some((id) => sourcesById.has(id)));
  document.getElementById('detail-facts').innerHTML = facts.map((fact) => `<li>${escapeHtml(fact.text)}${citeAll(fact.sourceIds)}</li>`).join('');
  document.getElementById('facts-section').hidden = facts.length === 0;

  // Danh sách nguồn tham khảo, đặt cuối trang.
  const sourceIds = [...citeNumbers.keys()];
  if (sourceIds.length) {
    document.getElementById('detail-sources').innerHTML = sourceIds.map((id) => {
      const source = sourcesById.get(id);
      const date = source.publishedOn ? ` · ${escapeHtml(source.publishedOn)}` : '';
      return `<li id="nguon-${escapeHtml(id)}"><strong>${escapeHtml(source.publisher)}</strong>${date}. <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a></li>`;
    }).join('');
    const sourceDisclosure = document.getElementById('sources-section');
    sourceDisclosure.hidden = false;
    // The SEO pages set a base URL; citations must still stay on the current page.
    const revealCitation = () => {
      if (!location.hash.startsWith('#nguon-')) return;
      const target = document.getElementById(location.hash.slice(1));
      if (target && sourceDisclosure.contains(target)) {
        sourceDisclosure.open = true;
        target.scrollIntoView();
      }
    };
    content.addEventListener('click', (event) => {
      if (event.target.closest('.vtd-cite a')) sourceDisclosure.open = true;
    });
    window.addEventListener('hashchange', revealCitation);
    revealCitation();
  }
})();
